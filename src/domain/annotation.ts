export const annotationLead = "I led the redesign so people could switch tasks on one canvas.";

export const annotationResult = {
  amount: "Over 30%",
  scope: "Reported productivity gain across the broader redesign",
};

export const annotationExercise =
  "This exercise uses sample photos. Arrow-key placement, replay and adjustable rings are new.";

// Local WebP copies, scaled to 1600 pixels wide. The original files are on Wikimedia Commons.
export const annotationPhotos = [
  {
    id: "coast",
    name: "Blue sports car",
    credit: "Kace Rodriguez",
    license: "CC0",
    source: "https://commons.wikimedia.org/wiki/File:San_Mateo_Porsche_(Unsplash).jpg",
  },
  {
    id: "hong-kong",
    name: "Hong Kong taxi",
    credit: "Redd Angelo",
    license: "CC0",
    source: "https://commons.wikimedia.org/wiki/File:Red_taxi_hong_kong_street_(Unsplash).jpg",
  },
  {
    id: "yellow",
    name: "Yellow hatchback",
    credit: "Michail Sapiton",
    license: "CC0",
    source: "https://commons.wikimedia.org/wiki/File:Parked_yellow_car_(Unsplash).jpg",
  },
  {
    id: "parked",
    name: "White SUV",
    credit: "Public Domain Images",
    license: "Public domain",
    source: "https://commons.wikimedia.org/wiki/File:Parked_cars_on_street.jpg",
  },
] as const;
