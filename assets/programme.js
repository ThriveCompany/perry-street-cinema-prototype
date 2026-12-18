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
    "dune": [
      "10:30",
      "13:20",
      "16:10",
      "19:00"
    ],
    "doomsday": [
      "10:45",
      "13:35",
      "16:25",
      "19:15",
      "20:10"
    ],
    "hexed": [
      "10:30",
      "14:25"
    ],
    "littlemonsters": [
      "10:15",
      "12:35",
      "16:15"
    ],
    "amateur": [
      "16:30",
      "18:55"
    ],
    "focker": [
      "12:05",
      "14:10",
      "18:05"
    ]
  },
  {
    "dune": [
      "10:30",
      "13:20",
      "16:10",
      "19:00"
    ],
    "doomsday": [
      "10:45",
      "13:35",
      "16:25"
    ],
    "hungergames": [
      "12:45",
      "19:15"
    ],
    "moana2": [
      "10:10",
      "14:25",
      "15:45"
    ],
    "hexed": [
      "12:15",
      "16:25"
    ],
    "amateur": [
      "10:20",
      "17:45",
      "18:35"
    ]
  },
  {
    "dune": [
      "10:30",
      "13:20",
      "16:10"
    ],
    "fantasticfour": [
      "10:20",
      "16:50",
      "19:00"
    ],
    "doomsday": [
      "10:45",
      "13:35",
      "16:25",
      "19:15"
    ],
    "insideout2": [
      "10:15",
      "12:35",
      "14:25"
    ],
    "lilo": [
      "12:15",
      "16:25"
    ],
    "amateur": [
      "14:30",
      "18:35"
    ]
  },
  {
    "dune": [
      "10:30",
      "13:20",
      "16:10"
    ],
    "spiderman": [
      "10:20",
      "17:40",
      "19:00"
    ],
    "doomsday": [
      "10:45",
      "13:35",
      "16:25"
    ],
    "violentnight": [
      "13:10",
      "18:55",
      "19:15"
    ],
    "hexed": [
      "10:15",
      "12:20",
      "16:50"
    ],
    "amateur": [
      "14:30",
      "15:20"
    ]
  },
  {
    "dune": [
      "10:30",
      "13:20",
      "16:10"
    ],
    "hungergames": [
      "10:20",
      "19:00"
    ],
    "doomsday": [
      "10:45",
      "13:35",
      "16:25",
      "17:40"
    ],
    "amateur": [
      "13:15",
      "19:15"
    ],
    "littlemonsters": [
      "10:15",
      "14:10",
      "18:05"
    ],
    "focker": [
      "12:05",
      "15:35",
      "16:00"
    ]
  },
  {
    "dune": [
      "10:30",
      "13:20"
    ],
    "amateur": [
      "16:10",
      "16:45"
    ],
    "doomsday": [
      "10:30",
      "13:20",
      "16:10"
    ],
    "hexed": [
      "10:30",
      "14:35"
    ],
    "moana2": [
      "12:20",
      "12:35"
    ],
    "lilo": [
      "10:15",
      "14:20"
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
