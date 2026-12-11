export const cities = [['北京',39.90],['香港',22.32],['新加坡',1.29]];
export const rainfall = [33.2,38.9,75.3,153.0,290.6,491.5,385.8,453.2,321.4,120.3,39.3,28.8];
export const rainDays = [5.70,7.97,10.50,11.37,15.37,19.33,18.43,17.50,14.90,7.83,5.70,5.30];
export const census = [
  [2000,22.89,70.15,6.96],
  [2010,16.60,74.53,8.87],
  [2020,17.95,68.55,13.50],
];
const rad = Math.PI / 180;

export function hoursOfDay(day, latitude) {
  const gamma = 2 * Math.PI / 365 * (day - 1);
  const d = 0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma)
    - 0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma)
    - 0.002697 * Math.cos(3 * gamma) + 0.00148 * Math.sin(3 * gamma);
  const angle = Math.acos(Math.cos(90.833 * rad) / (Math.cos(latitude * rad) * Math.cos(d)) - Math.tan(latitude * rad) * Math.tan(d));
  return 24 * angle / Math.PI;
}

export function atmosphere(km) {
  const h = km * 1000;
  const temperature = km <= 11 ? 15.04 - 0.00649 * h : -56.46;
  const pressure = km <= 11
    ? 101.29 * ((temperature + 273.1) / 288.08) ** 5.256
    : 22.65 * Math.exp(1.73 - 0.000157 * h);
  return [pressure, pressure / (.2869 * (temperature + 273.1))];
}

export const colors = ['#285850','#bb5436','#826138'];
