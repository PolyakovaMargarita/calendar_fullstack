export interface Task {
  _id: string;
  title: string;
  date: string;
  order: number;
}

export interface NagerHoliday {
  date: string;
  localName: string;
  name: string;
  countryCode: string;
}
