export type MediaEntry = {
  id: string;
  title: string;
  year: number;
  genres: string[];
  description: string;
};

export const MOVIES_SAMPLE_NOTICE =
  "Static sample list. A live movie catalog is not connected yet.";

export const SAMPLE_MOVIES: MediaEntry[] = [
  { id: "movie-sample-1", title: "Blade Runner 2049", year: 2017, genres: ["Sci-Fi", "Drama"], description: "A young blade runner uncovers a secret that could plunge society into chaos." },
  { id: "movie-sample-2", title: "Spirited Away", year: 2001, genres: ["Animation", "Fantasy"], description: "A girl wanders into a world of spirits and must work to free her parents." },
  { id: "movie-sample-3", title: "Parasite", year: 2019, genres: ["Thriller", "Drama"], description: "A poor family schemes its way into the lives of a wealthy household." },
  { id: "movie-sample-4", title: "Mad Max: Fury Road", year: 2015, genres: ["Action", "Adventure"], description: "A desperate escape across the wasteland in a war rig." },
  { id: "movie-sample-5", title: "The Grand Budapest Hotel", year: 2014, genres: ["Comedy", "Adventure"], description: "A legendary concierge and his lobby boy get tangled in a theft and a family fortune." },
  { id: "movie-sample-6", title: "Inception", year: 2010, genres: ["Sci-Fi", "Action"], description: "A thief who steals secrets through dreams is offered a chance to plant an idea instead." },
  { id: "movie-sample-7", title: "Whiplash", year: 2014, genres: ["Drama", "Music"], description: "A drummer pushes himself to the limit under a ruthless instructor." },
  { id: "movie-sample-8", title: "Arrival", year: 2016, genres: ["Sci-Fi", "Drama"], description: "A linguist is recruited to communicate with visitors from space." },
  { id: "movie-sample-9", title: "The Dark Knight", year: 2008, genres: ["Action", "Crime"], description: "Batman faces the Joker, a criminal mastermind bent on chaos." },
  { id: "movie-sample-10", title: "Coco", year: 2017, genres: ["Animation", "Family"], description: "A boy enters the Land of the Dead to find his great-great-grandfather." },
  { id: "movie-sample-11", title: "Knives Out", year: 2019, genres: ["Mystery", "Comedy"], description: "A detective investigates the death of a wealthy crime novelist." },
  { id: "movie-sample-12", title: "Everything Everywhere All at Once", year: 2022, genres: ["Sci-Fi", "Comedy"], description: "A laundromat owner is pulled into a multiverse conflict." },
];
