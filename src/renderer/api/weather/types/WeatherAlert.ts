




export interface WeatherAlertLocation {

  latitude: number;

  longitude: number;

  city: string;
}


export interface WeatherAlertSummary {

  id: string;

  title: string;

  text: string;

  level: string;

  severity: string;

  severityColor: string;

  typeName: string;

  sender: string;

  pubTime: string;
}


export interface StartupWeatherAlertPayload {

  location: WeatherAlertLocation;

  alerts: WeatherAlertSummary[];
}
