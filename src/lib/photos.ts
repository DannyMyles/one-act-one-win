import type { Credit } from "./types"

type Photo = { src: string; alt: string; credit: Credit }

/**
 * Page-header photos of places (no identifiable people), from Wikimedia Commons. They ship with the
 * site in /public/photos; see PHOTO_CREDITS.md. Replace with the Foundation's own photos when available.
 */
export const PHOTOS = {
  dispensary: {
    src: "/photos/shimoni-dispensary.jpg",
    alt: "Shimoni Public Dispensary, Kwale County",
    credit: { text: "Nealoveselectricity · CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Shimoni_Public_Dispensary.JPG" },
  },
  teaHills: {
    src: "/photos/kiambu-tea-hills.jpg",
    alt: "Tea fields on the hills of Kiambu County",
    credit: { text: "Cmwaura · CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Tea_Plantation_in_Kiambu_County_in_Kenya.jpg" },
  },
  aberdare: {
    src: "/photos/aberdare-view.jpg",
    alt: "View across the central highlands from the Aberdares",
    credit: { text: "Daniel Case · CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:View_from_Aberdare_Country_Club,_Kenya.jpg" },
  },
  road: {
    src: "/photos/country-road.jpg",
    alt: "A country road through green hills in Kenya",
    credit: { text: "Ninara · CC BY 2.0", url: "https://commons.wikimedia.org/wiki/File:Road_from_Nairobi_to_Maasai_Mara.jpg" },
  },
  teaFarm: {
    src: "/photos/tea-farm.jpg",
    alt: "A tea farm in Kenya",
    credit: { text: "SeanTwice · Public domain (CC0)", url: "https://commons.wikimedia.org/wiki/File:Tea_Farm_in_Kenya.jpg" },
  },
  loita: {
    src: "/photos/loita-health-centre.jpg",
    alt: "Loita Community Health and Education Centre, Narok County",
    credit: { text: "Queen Asali · CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Loita_Community_Health_%26_Education_Centre-Entasekera.jpg" },
  },
} satisfies Record<string, Photo>
