

export default class NativeBookmarkParser {
  
  parseFromString(): { querySelectorAll: () => { getAttribute: (key: string) => string | null; textContent: string; closest: () => null }[] } {
    return { querySelectorAll: () => [{ getAttribute: (key: string) => key === 'href' ? 'https://new.example' : null, textContent: 'New', closest: () => null }] };
  }
}
