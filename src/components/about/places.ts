/** The places photographed most, and where each sits on the Field Grounds map. */

import { MAP_BOUNDS, MAP_HEIGHT, MAP_WIDTH } from "./mapPaths";

export type Place = { name: string; lat: number; lon: number };
export type FieldGround = Place & { /** Google Maps search text. */ query: string };

export const FIELD_GROUNDS: FieldGround[] = [
  { name: "Olentangy Trail", query: "Olentangy Trail, Columbus, OH", lat: 40.055, lon: -83.03 },
  { name: "Highbanks Metro Park", query: "Highbanks Metro Park, Lewis Center, OH", lat: 40.139, lon: -83.025 },
  { name: "Char-Mar Ridge Park", query: "Char-Mar Ridge Park, Lewis Center, OH", lat: 40.2, lon: -82.901 },
  { name: "Hoover Nature Preserve", query: "Hoover Nature Preserve, Galena, OH", lat: 40.215, lon: -82.88 },
  { name: "Hogback Ridge Park", query: "Hogback Ridge Park, Sunbury, OH", lat: 40.31, lon: -82.942 },
  {
    name: "Alum Creek Below Dam Recreation Area",
    query: "Alum Creek Below Dam Recreation Area, Galena, OH",
    lat: 40.181,
    lon: -82.962,
  },
];

/** Towns labelled on the map, to give the pins some bearings. */
export const TOWNS: Place[] = [
  { name: "Delaware", lat: 40.299, lon: -83.068 },
  { name: "Sunbury", lat: 40.243, lon: -82.859 },
  { name: "Powell", lat: 40.158, lon: -83.075 },
  { name: "Westerville", lat: 40.126, lon: -82.93 },
  { name: "Worthington", lat: 40.093, lon: -83.018 },
  { name: "Columbus", lat: 39.966, lon: -83.001 },
];

/** Turns latitude and longitude into map units (flat projection; the area is small). */
export function projectPlace({ lat, lon }: Pick<Place, "lat" | "lon">) {
  const { north, south, west, east } = MAP_BOUNDS;
  return {
    x: ((lon - west) / (east - west)) * MAP_WIDTH,
    y: ((north - lat) / (north - south)) * MAP_HEIGHT,
  };
}

export function mapsSearchUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
