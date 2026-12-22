 

use crate::shared::{time::now_ms, Result};
use base64::{engine::general_purpose::STANDARD, Engine};
use serde_json::{json, Value};
use std::{
    collections::BTreeMap,
    io::Cursor,
    sync::{
        atomic::{AtomicBool, AtomicU8, Ordering},
        mpsc::{self, Receiver, SyncSender},
        Arc, Mutex,
    },
    time::{Duration, Instant},
};
use windows::{
    core::{Interface, RuntimeType},
    Foundation::TypedEventHandler,
    Media::Control::{
        GlobalSystemMediaTransportControlsSession as Session,
        GlobalSystemMediaTransportControlsSessionManager as Manager,
        GlobalSystemMediaTransportControlsSessionPlaybackStatus as Status,
    },
    Storage::Streams::{DataReader, IRandomAccessStreamReference},
};
use windows_future::{AsyncOperationCompletedHandler, AsyncStatus, IAsyncOperation};

const MEDIA: u8 = 1;
const CLOCK: u8 = 2;
const RETRY: u8 = 4;
const MEDIA_RETRIES: u8 = 3;
const TICKS_PER_SECOND: f64 = 10_000_000.;
const EPOCH_TICKS: i64 = 116_444_736_000_000_000;
const ARTWORK_BUDGET: usize = 4 * 1024 * 1024;
const READ_TIMEOUT: Duration = Duration::from_secs(1);

const MEDIA_TIMEOUT: Duration = Duration::from_secs(5);

fn wait<T: RuntimeType>(
    task: windows::core::Result<IAsyncOperation<T>>,
    timeout: Duration,
) -> Result<T> {
    let task = task.map_err(|error| error.to_string())?;
    if task.Status().map_err(|error| error.to_string())? == AsyncStatus::Started {
        let (send, receive) = mpsc::sync_channel(1);
        task.SetCompleted(&AsyncOperationCompletedHandler::new(move |_, _| {
            let _ = send.try_send(());
            Ok(())
        }))
        .map_err(|error| error.to_string())?;
        if receive.recv_timeout(timeout).is_err() {
            let _ = task.Cancel();
            return Err("SMTC operation timed out".into());
        }
    }
    task.GetResults().map_err(|error| error.to_string())
}

fn read_artwork(
    reference: &IRandomAccessStreamReference,
    timeout: Duration,
) -> Result<Option<String>> {
    let stream = wait(reference.OpenReadAsync(), timeout)?;
    let size = stream.Size().map_err(|error| error.to_string())?;
    if size == 0 || size > 8 * 1024 * 1024 {
        return Ok(None);
    }
    let input = stream
        .GetInputStreamAt(0)
        .map_err(|error| error.to_string())?;
    let reader = DataReader::CreateDataReader(&input).map_err(|error| error.to_string())?;
    let load = reader
        .LoadAsync(size as u32)
        .and_then(|op| op.cast::<IAsyncOperation<u32>>());
    if wait(load, timeout)? != size as u32 {
        return Err("SMTC artwork stream ended early".into());
    }
    let mut bytes = vec![0; size as usize];
    reader
        .ReadBytes(&mut bytes)
        .map_err(|error| error.to_string())?;
    Ok(decode_artwork(bytes))
}

fn decode_artwork(bytes: Vec<u8>) -> Option<String> {
    let mut image_reader = image::ImageReader::new(Cursor::new(bytes))
        .with_guessed_format()
        .ok()?;
    let mut limits = image::Limits::default();
    limits.max_image_width = Some(8192);
    limits.max_image_height = Some(8192);
    limits.max_alloc = Some(64 * 1024 * 1024);
    image_reader.limits(limits);
    let image = image_reader.decode().ok()?;
    let cover = if image.width() > 256 || image.height() > 256 {
        image.thumbnail(256, 256)
    } else {
        image
    };
    let mut png = Cursor::new(Vec::new());
    cover.write_to(&mut png, image::ImageFormat::Png).ok()?;
    Some(format!(
        "data:image/png;base64,{}",
        STANDARD.encode(png.into_inner())
    ))
}

struct MediaRead {
    metadata: Value,
    cover: Option<String>,
    
    complete: bool,
}

fn read_media(session: &Session, artwork: bool, timeout: Duration) -> Result<MediaRead> {
    let props = wait(session.TryGetMediaPropertiesAsync(), timeout)?;
    let metadata = json!({
        "title": props.Title().unwrap_or_default().to_string_lossy(),
        "artist": props.Artist().unwrap_or_default().to_string_lossy(),
        "albumTitle": props.AlbumTitle().unwrap_or_default().to_string_lossy(),
    });
    let (cover, complete) = match props.Thumbnail().ok().filter(|_| artwork) {
        Some(reference) => match read_artwork(&reference, timeout) {
            Ok(cover) => (cover, true),
            Err(_) => (None, false),
        },
        None => (None, true),
    };
    Ok(MediaRead {
        metadata,
        cover,
        complete,
    })
}

#[derive(Clone, Copy, PartialEq)]
struct RawTimeline {
    position: i64,
    start: i64,
    end: i64,
    updated: i64,
}

#[derive(Default)]
struct TimelineClock {
    previous: Option<(RawTimeline, f64, u64, bool, f64)>,
}

impl TimelineClock {
    
    fn sample(&mut self, raw: RawTimeline, now: u64, playing: bool, rate: f64) -> f64 {
        let start = raw.start as f64 / TICKS_PER_SECOND;
        let end = raw.end as f64 / TICKS_PER_SECOND;
        let (position, updated, was_playing, old_rate) = match self.previous {
            Some((previous, position, sampled, was_playing, rate)) if previous == raw => {
                (position, sampled, was_playing, rate)
            }
            _ => (
                raw.position as f64 / TICKS_PER_SECOND,
                raw.updated
                    .checked_sub(EPOCH_TICKS)
                    .filter(|ticks| *ticks > 0)
                    .map(|ticks| ticks as u64 / 10_000)
                    .unwrap_or(now),
                playing,
                rate,
            ),
        };
        let elapsed = now.saturating_sub(updated) as f64 / 1000.;
        let mut position =
            (position + if was_playing { elapsed * old_rate } else { 0. }).max(start);
        if end > start {
            position = position.min(end);
        }
        self.previous = Some((raw, position, now, playing, rate));
        position
    }
}

fn read_clock(session: &Session, clock: &mut TimelineClock) -> (Value, Value) {
    let Ok(info) = session.GetPlaybackInfo() else {
        return (Value::Null, Value::Null);
    };
    let status = info.PlaybackStatus().ok();
    let rate = info
        .PlaybackRate()
        .ok()
        .and_then(|value| value.Value().ok())
        .filter(|value| value.is_finite() && *value >= 0.);
    let timeline = (|| {
        let properties = session.GetTimelineProperties().ok()?;
        let raw = RawTimeline {
            position: properties.Position().ok()?.Duration,
            start: properties.StartTime().ok()?.Duration,
            end: properties.EndTime().ok()?.Duration,
            updated: properties
                .LastUpdatedTime()
                .ok()
                .map_or(0, |time| time.UniversalTime),
        };
        let now = now_ms();
        let position = clock.sample(
            raw,
            now,
            status == Some(Status::Playing),
            rate.unwrap_or(1.),
        );
        let seconds = |ticks| ticks as f64 / TICKS_PER_SECOND;
        Some(json!({
            "position": position, "sampledAtMs": now,
            "duration": (seconds(raw.end) - seconds(raw.start)).max(0.),
            "startTime": seconds(raw.start), "endTime": seconds(raw.end),
            "minSeekTime": properties.MinSeekTime().ok().map(|time| seconds(time.Duration)),
            "maxSeekTime": properties.MaxSeekTime().ok().map(|time| seconds(time.Duration)),
        }))
    })();
    (
        json!({"playbackStatus":status.map(|status| status.0),"playbackRate":rate}),
        json!(timeline),
    )
}

struct Subscription {
    session: Session,
    events: [Option<i64>; 3],
    dirty: Arc<AtomicU8>,
    clock: TimelineClock,
    
    finished: Arc<Mutex<Option<Result<MediaRead>>>>,
    reading: bool,
    attempts: u8,
}

impl Subscription {
    fn new(session: Session, wake: &SyncSender<()>) -> windows::core::Result<Self> {
        let mut subscription = Self {
            session,
            events: [None; 3],
            dirty: Arc::new(AtomicU8::new(MEDIA | CLOCK)),
            clock: TimelineClock::default(),
            finished: Arc::new(Mutex::new(None)),
            reading: false,
            attempts: 0,
        };
        let notify = || {
            let dirty = subscription.dirty.clone();
            let wake = wake.clone();
            move |flags| {
                dirty.fetch_or(flags, Ordering::Release);
                let _ = wake.try_send(());
            }
        };
        let media = notify();
        let playback = notify();
        let timeline = notify();
        subscription.events[0] = Some(subscription.session.MediaPropertiesChanged(
            &TypedEventHandler::new(move |_, _| {
                media(MEDIA);
                Ok(())
            }),
        )?);
        subscription.events[1] = Some(subscription.session.PlaybackInfoChanged(
            &TypedEventHandler::new(move |_, _| {
                playback(CLOCK);
                Ok(())
            }),
        )?);
        subscription.events[2] = Some(subscription.session.TimelinePropertiesChanged(
            &TypedEventHandler::new(move |_, _| {
                timeline(CLOCK);
                Ok(())
            }),
        )?);
        Ok(subscription)
    }

    fn start_media_read(&mut self, wake: &SyncSender<()>) {
        self.reading = true;
        let session = self.session.clone();
        let finished = self.finished.clone();
        let wake = wake.clone();
        let spawned = std::thread::Builder::new()
            .name("smtc-media".into())
            .spawn(move || {
                let apartment = super::ComApartment::enter();
                let result = match apartment {
                    Some(_) => read_media(&session, true, MEDIA_TIMEOUT),
                    None => Err("Cannot initialize SMTC COM".into()),
                };
                
                drop(session);
                *finished.lock().unwrap() = Some(result);
                let _ = wake.try_send(());
                drop(apartment);
            });
        if let Err(error) = spawned {
            *self.finished.lock().unwrap() = Some(Err(error.to_string()));
        }
    }

    fn take_media(&mut self, id: &str) -> Option<(Value, Option<String>)> {
        let result = self.finished.lock().unwrap().take()?;
        self.reading = false;
        let (media, complete) = match result {
            Ok(read) => (Some((read.metadata, read.cover)), read.complete),
            Err(error) => {
                eprintln!("[SMTC] Cannot read media for {id}: {error}");
                (None, false)
            }
        };
        if complete {
            self.attempts = 0;
        } else if self.attempts < MEDIA_RETRIES {
            self.attempts += 1;
            self.dirty.fetch_or(RETRY, Ordering::Release);
        }
        media
    }
}

impl Drop for Subscription {
    fn drop(&mut self) {
        if let Some(token) = self.events[0] {
            let _ = self.session.RemoveMediaPropertiesChanged(token);
        }
        if let Some(token) = self.events[1] {
            let _ = self.session.RemovePlaybackInfoChanged(token);
        }
        if let Some(token) = self.events[2] {
            let _ = self.session.RemoveTimelinePropertiesChanged(token);
        }
    }
}

pub(crate) struct Api {
    snapshots: Mutex<BTreeMap<String, (Session, Value)>>,
    manager: Manager,
}

impl Api {
    
    pub(crate) fn snapshot(&self) -> Vec<Value> {
        self.snapshots
            .lock()
            .unwrap()
            .values()
            .map(|(_, value)| value.clone())
            .collect()
    }

    pub(crate) fn session_snapshot(&self, source: &str) -> Option<Value> {
        self.snapshots
            .lock()
            .unwrap()
            .get(source)
            .map(|(_, value)| value.clone())
    }

    pub(crate) fn command(&self, source: &str, name: &str, value: Option<f64>) -> Result<()> {
        let _apartment = super::ComApartment::enter().ok_or("Cannot initialize SMTC COM")?;
        let cached = self
            .snapshots
            .lock()
            .unwrap()
            .get(source)
            .map(|(session, _)| session.clone());
        
        let session = match self.manager.GetSessions() {
            Ok(sessions) => {
                let live: Vec<Session> = sessions
                    .into_iter()
                    .filter(|session| {
                        session
                            .SourceAppUserModelId()
                            .is_ok_and(|id| id.to_string_lossy() == source)
                    })
                    .collect();
                cached
                    .filter(|session| live.contains(session))
                    .or_else(|| live.into_iter().next())
            }
            Err(_) => cached,
        }
        .ok_or("No active media session")?;
        let operation = match name {
            "play" => session.TryPlayAsync(),
            "pause" => session.TryPauseAsync(),
            "next" => session.TrySkipNextAsync(),
            "previous" => session.TrySkipPreviousAsync(),
            "seek" => {
                let seconds = value
                    .filter(|value| {
                        value.is_finite()
                            && *value >= 0.
                            && *value < i64::MAX as f64 / TICKS_PER_SECOND
                    })
                    .ok_or("Invalid seek position")?;
                session.TryChangePlaybackPositionAsync((seconds * TICKS_PER_SECOND).round() as i64)
            }
            _ => return Err("Unknown media command".into()),
        };
        if wait(operation, Duration::from_secs(3))? {
            Ok(())
        } else {
            Err(format!("SMTC {name} was rejected by the media session"))
        }
    }
}

pub(crate) struct Monitor {
    subscriptions: BTreeMap<String, Subscription>,
    manager: Manager,
    sessions_changed: i64,
    topology_dirty: Arc<AtomicBool>,
    topology_sampled: Option<Instant>,
    wake: SyncSender<()>,
    receiver: Receiver<()>,
    api: Arc<Api>,
    _apartment: super::ComApartment,
}

impl Monitor {
    
    pub(crate) fn open() -> Result<Self> {
        let apartment = super::ComApartment::enter().ok_or("Cannot initialize SMTC COM")?;
        let manager = wait(Manager::RequestAsync(), Duration::from_secs(4))?;
        let (wake, receiver) = mpsc::sync_channel(1);
        let topology_dirty = Arc::new(AtomicBool::new(true));
        let dirty = topology_dirty.clone();
        let notify = wake.clone();
        let sessions_changed = manager
            .SessionsChanged(&TypedEventHandler::new(move |_, _| {
                dirty.store(true, Ordering::Release);
                let _ = notify.try_send(());
                Ok(())
            }))
            .map_err(|error| error.to_string())?;
        let api = Arc::new(Api {
            snapshots: Mutex::new(BTreeMap::new()),
            manager: manager.clone(),
        });
        Ok(Self {
            subscriptions: BTreeMap::new(),
            manager,
            sessions_changed,
            topology_dirty,
            topology_sampled: None,
            wake,
            receiver,
            api,
            _apartment: apartment,
        })
    }

    pub(crate) fn api(&self) -> Arc<Api> {
        self.api.clone()
    }

    fn sync_sessions(&mut self, changes: &mut Vec<Value>) -> Result<()> {
        let sessions = self
            .manager
            .GetSessions()
            .map_err(|error| error.to_string())?;
        let mut current = BTreeMap::new();
        for session in sessions {
            let Some(id) = session
                .SourceAppUserModelId()
                .ok()
                .filter(|id| !id.is_empty())
                .map(|id| id.to_string_lossy())
            else {
                continue;
            };
            
            let subscribed = self
                .subscriptions
                .get(&id)
                .is_some_and(|subscription| subscription.session == session);
            if subscribed || !current.contains_key(&id) {
                current.insert(id, session);
            }
        }
        self.subscriptions.retain(|id, subscription| {
            let next = current.get(id);
            if next == Some(&subscription.session) {
                return true;
            }
            if next.is_none() {
                self.api.snapshots.lock().unwrap().remove(id);
                changes.push(json!({"sourceAppId":id,"removed":true}));
            }
            false
        });
        for (id, session) in current {
            if !self.subscriptions.contains_key(&id) {
                match Subscription::new(session, &self.wake) {
                    Ok(subscription) => {
                        self.subscriptions.insert(id, subscription);
                    }
                    Err(error) => eprintln!("[SMTC] Cannot subscribe to {id}: {error}"),
                }
            }
        }
        Ok(())
    }

    pub(crate) fn refresh(&mut self) -> Result<Vec<Value>> {
        let mut changes = Vec::new();
        if self.topology_dirty.swap(false, Ordering::AcqRel)
            || self
                .topology_sampled
                .is_none_or(|sample| sample.elapsed() >= Duration::from_secs(5))
        {
            self.topology_sampled = Some(Instant::now());
            if let Err(error) = self.sync_sessions(&mut changes) {
                
                self.topology_dirty.store(true, Ordering::Release);
                return Err(error);
            }
        }
        for (id, watched) in &mut self.subscriptions {
            let media = watched.take_media(id);
            let flags = watched.dirty.swap(0, Ordering::AcqRel);
            if flags & MEDIA != 0 {
                watched.attempts = 0;
            }
            if flags & (MEDIA | RETRY) != 0 {
                if watched.reading {
                    
                    watched
                        .dirty
                        .fetch_or(flags & (MEDIA | RETRY), Ordering::Release);
                } else {
                    watched.start_media_read(&self.wake);
                }
            }
            if flags & CLOCK == 0 && media.is_none() {
                continue;
            }
            let (playback, timeline) = read_clock(&watched.session, &mut watched.clock);
            let delta = self
                .api
                .update(id, &watched.session, media, playback, timeline);
            changes.push(delta);
        }
        Ok(changes)
    }

    pub(crate) fn wait_for_changes(&mut self) -> Result<Vec<Value>> {
        let _ = self.receiver.recv_timeout(Duration::from_millis(250));
        self.refresh()
    }
}

impl Drop for Monitor {
    fn drop(&mut self) {
        let _ = self.manager.RemoveSessionsChanged(self.sessions_changed);
        self.subscriptions.clear();
        self.api.snapshots.lock().unwrap().clear();
    }
}

impl Api {
    fn update(
        &self,
        id: &str,
        session: &Session,
        media: Option<(Value, Option<String>)>,
        playback: Value,
        timeline: Value,
    ) -> Value {
        let mut entries = self.snapshots.lock().unwrap();
        let mut delta = json!({"sourceAppId":id,"playback":playback,"timeline":timeline});
        let media = media.map(|(metadata, cover)| {
            let used: usize = entries
                .iter()
                .filter(|(source, _)| source.as_str() != id)
                .filter_map(|(_, (_, snapshot))| snapshot["media"]["thumbnail"].as_str())
                .map(str::len)
                .sum();
            let cover = cover.filter(|image| used + image.len() <= ARTWORK_BUDGET);
            (metadata, cover)
        });
        let (current, snapshot) = entries
            .entry(id.into())
            .or_insert_with(|| (session.clone(), json!({"sourceAppId":id})));
        
        if current != session {
            *current = session.clone();
        }
        if let Some((metadata, cover)) = media {
            let cover = json!(cover);
            if snapshot["media"]["thumbnail"] != cover {
                delta["artworkChanged"] = json!(true);
                delta["thumbnail"] = cover.clone();
            }
            let mut next = metadata.clone();
            next["thumbnail"] = cover;
            if snapshot["media"] != next {
                delta["mediaChanged"] = json!(true);
                delta["media"] = metadata;
            }
            snapshot["media"] = next;
        }
        snapshot["playback"] = playback;
        if !timeline.is_null() {
            snapshot["timeline"] = timeline;
        }
        delta
    }
}

pub(crate) fn list_sessions() -> Result<Vec<Value>> {
    let _apartment = super::ComApartment::enter().ok_or("Cannot initialize SMTC COM")?;
    let manager = wait(Manager::RequestAsync(), Duration::from_secs(4))?;
    collect_sessions(&manager)
}

pub(crate) fn watch_sessions(
    interval: Duration,
    mut emit: impl FnMut(&[Value]) -> bool,
) -> Result<()> {
    let _apartment = super::ComApartment::enter().ok_or("Cannot initialize SMTC COM")?;
    let manager = wait(Manager::RequestAsync(), Duration::from_secs(4))?;
    while emit(&collect_sessions(&manager)?) {
        std::thread::sleep(interval);
    }
    Ok(())
}

fn collect_sessions(manager: &Manager) -> Result<Vec<Value>> {
    let sessions = manager.GetSessions().map_err(|error| error.to_string())?;
    let mut result = Vec::new();
    for session in sessions {
        let id = session.SourceAppUserModelId().unwrap_or_default();
        if id.is_empty() {
            continue;
        }
        let media = read_media(&session, false, READ_TIMEOUT)
            .ok()
            .map(|read| read.metadata);
        let (playback, timeline) = read_clock(&session, &mut TimelineClock::default());
        result.push(json!({"sourceAppId":id.to_string_lossy(),"media":media,"playback":playback,"timeline":timeline}));
    }
    Ok(result)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn pause_without_a_new_timeline_preserves_the_projected_position() {
        let raw = RawTimeline {
            position: 10_000_000,
            start: 0,
            end: 100_000_000,
            updated: EPOCH_TICKS + 10_000_000,
        };
        let mut clock = TimelineClock::default();
        assert_eq!(clock.sample(raw, 2000, true, 2.), 3.);
        assert_eq!(clock.sample(raw, 3000, false, 2.), 5.);
        assert_eq!(clock.sample(raw, 5000, false, 2.), 5.);
        assert_eq!(clock.sample(raw, 6000, true, 1.), 5.);
        assert_eq!(clock.sample(raw, 20000, true, 1.), 10.);
    }
}
