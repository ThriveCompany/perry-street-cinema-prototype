// Illustrative weekly schedule, informed by Perry Street’s published 19–24 December 2026 programme.
// Screen allocation and availability are simulated. Earlier films are retained for demonstration.
export const sampleDates = [
  {
    "id": "2026-12-19",
    "label": "Saturday",
    "short": "19 Dec"
  },
  {
    "id": "2026-12-20",
    "label": "Sunday",
    "short": "20 Dec"
  },
  {
    "id": "2026-12-21",
    "label": "Monday",
    "short": "21 Dec"
  },
  {
    "id": "2026-12-22",
    "label": "Tuesday",
    "short": "22 Dec"
  },
  {
    "id": "2026-12-23",
    "label": "Wednesday",
    "short": "23 Dec"
  },
  {
    "id": "2026-12-24",
    "label": "Thursday",
    "short": "24 Dec"
  }
];

export const sampleProgramme = [
  {
    "doomsday": [
      "10:45",
      "13:35",
      "16:25"
    ],
    "amateur": [
      "14:30",
      "19:15"
    ],
    "dune": [
      "10:30",
      "13:20",
      "16:10"
    ],
    "insideout2": [
      "19:00"
    ],
    "hexed": [
      "10:30"
    ],
    "littlemonsters": [
      "12:40"
    ],
    "focker": [
      "16:50"
    ],
    "violentnight": [
      "18:55"
    ],
    "moana2": [
      "10:15"
    ],
    "lilo": [
      "12:15"
    ],
    "hungergames": [
      "14:25"
    ],
    "fantasticfour": [
      "17:25"
    ],
    "spiderman": [
      "19:40"
    ]
  },
  {
    "doomsday": [
      "10:45",
      "13:35",
      "19:25"
    ],
    "hungergames": [
      "16:25"
    ],
    "dune": [
      "10:30",
      "13:20",
      "16:10",
      "19:00"
    ],
    "littlemonsters": [
      "10:30"
    ],
    "hexed": [
      "12:15"
    ],
    "moana2": [
      "14:25"
    ],
    "amateur": [
      "16:25",
      "19:40"
    ],
    "focker": [
      "18:50"
    ],
    "lilo": [
      "10:20"
    ],
    "insideout2": [
      "12:30"
    ],
    "spiderman": [
      "14:30"
    ],
    "fantasticfour": [
      "17:25"
    ]
  },
  {
    "doomsday": [
      "10:45",
      "13:35",
      "16:25",
      "19:15"
    ],
    "dune": [
      "10:30",
      "13:20",
      "19:10"
    ],
    "hungergames": [
      "16:10"
    ],
    "hexed": [
      "10:30"
    ],
    "littlemonsters": [
      "12:40"
    ],
    "amateur": [
      "14:30",
      "18:45"
    ],
    "focker": [
      "16:50"
    ],
    "violentnight": [
      "18:55"
    ],
    "fantasticfour": [
      "10:20"
    ],
    "moana2": [
      "12:35"
    ],
    "insideout2": [
      "14:35"
    ],
    "lilo": [
      "16:35"
    ]
  },
  {
    "doomsday": [
      "10:45",
      "13:35",
      "16:25"
    ],
    "spiderman": [
      "19:15"
    ],
    "dune": [
      "10:30",
      "16:15",
      "19:05"
    ],
    "hungergames": [
      "13:20"
    ],
    "littlemonsters": [
      "10:30"
    ],
    "hexed": [
      "12:15",
      "18:50"
    ],
    "amateur": [
      "14:25",
      "16:15"
    ],
    "focker": [
      "16:45"
    ],
    "insideout2": [
      "10:10"
    ],
    "moana2": [
      "12:05"
    ],
    "lilo": [
      "14:05"
    ],
    "fantasticfour": [
      "18:40"
    ]
  },
  {
    "doomsday": [
      "10:45",
      "13:35",
      "16:25"
    ],
    "amateur": [
      "14:30",
      "19:15"
    ],
    "dune": [
      "10:30",
      "13:20",
      "19:10"
    ],
    "hungergames": [
      "16:10"
    ],
    "hexed": [
      "10:30"
    ],
    "littlemonsters": [
      "12:40"
    ],
    "focker": [
      "16:50",
      "18:35"
    ],
    "violentnight": [
      "18:55"
    ],
    "moana2": [
      "10:15"
    ],
    "insideout2": [
      "12:15"
    ],
    "lilo": [
      "14:10"
    ],
    "fantasticfour": [
      "16:20"
    ]
  },
  {
    "doomsday": [
      "10:30",
      "13:20",
      "16:10"
    ],
    "dune": [
      "10:30",
      "16:15"
    ],
    "hungergames": [
      "13:20"
    ],
    "hexed": [
      "10:30"
    ],
    "littlemonsters": [
      "12:40"
    ],
    "amateur": [
      "14:25"
    ],
    "focker": [
      "16:45"
    ],
    "lilo": [
      "10:15"
    ],
    "spiderman": [
      "12:25"
    ],
    "violentnight": [
      "15:15"
    ],
    "insideout2": [
      "17:25"
    ]
  }
];

export const sampleSessions = sampleDates.flatMap((day, index) =>
  Object.entries(sampleProgramme[index]).flatMap(([filmId, times]) =>
    times.map(rawTime => {
      const [hour, minute] = rawTime.split(":").map(Number);
      return {
        id: `${filmId}:perry:${day.id}:${rawTime}`,
        filmId, venueId: "perry", date: day.id, rawTime,
        time: `${hour % 12 || 12}:${String(minute).padStart(2,"0")} ${hour < 12 ? "AM" : "PM"}`,
        unavailable: false, experience: "2D · Sample", sourceCode: "DEMO"
      };
    })
  )
);
