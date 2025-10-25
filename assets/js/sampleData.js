// Seed data for the MVP (stored to localStorage on first load)
window.TRAVEL_SAMPLE = {
  users: [
    { id: "u0", name: "You",   handle: "@you",   bio: "Traveler, foodie, loves boutique stays.", avatar: "🙂" },
    { id: "u1", name: "Aaliya",handle: "@aaliya",bio: "Design-first traveler. Cities > beaches.", avatar: "🧿" },
    { id: "u2", name: "Vali",  handle: "@vali",  bio: "Adventure + tech. Prefers Japan.", avatar: "🛠️" }
  ],
  items: [
    { id:"i-paris",  type:"city",  name:"Paris",   meta:"France", emoji:"🌆" },
    { id:"i-tokyo",  type:"city",  name:"Tokyo",   meta:"Japan",  emoji:"🌇" },
    { id:"i-venice", type:"city",  name:"Venice",  meta:"Italy",  emoji:"🏞️" },

    { id:"i-lutetia", type:"hotel", name:"Hotel Lutetia", meta:"Paris", emoji:"🏨" },
    { id:"i-parkhyatt-tokyo", type:"hotel", name:"Park Hyatt", meta:"Tokyo", emoji:"🏨" },
    { id:"i-gritti", type:"hotel", name:"The Gritti Palace", meta:"Venice", emoji:"🏨" },

    { id:"i-kyoto-food", type:"tour", name:"Kyoto Night Food Tour", meta:"Kyoto", emoji:"🍜" },
    { id:"i-louvre", type:"tour", name:"Louvre Skip-the-Line", meta:"Paris", emoji:"🖼️" },
    { id:"i-gondola", type:"tour", name:"Venice Gondola Ride", meta:"Venice", emoji:"🛶" }
  ],
  lists: [
    {
      id:"l-you-romantic",
      userId:"u0",
      name:"Romantic Destinations",
      type:"city",
      tags:["romantic"],
      items:[
        { itemId:"i-venice", rating:1520, wins:3, losses:2 },
        { itemId:"i-paris", rating:1510, wins:3, losses:2 },
        { itemId:"i-tokyo", rating:1480, wins:2, losses:4 }
      ]
    },
    {
      id:"l-aaliya-hotels",
      userId:"u1",
      name:"Boutique Hotels I Love",
      type:"hotel",
      tags:["boutique"],
      items:[
        { itemId:"i-lutetia", rating:1540, wins:4, losses:2 },
        { itemId:"i-gritti", rating:1510, wins:3, losses:2 },
        { itemId:"i-parkhyatt-tokyo", rating:1475, wins:2, losses:4 }
      ]
    },
    {
      id:"l-vali-tours",
      userId:"u2",
      name:"Best Tours So Far",
      type:"tour",
      tags:["adventure"],
      items:[
        { itemId:"i-kyoto-food", rating:1560, wins:5, losses:1 },
        { itemId:"i-louvre", rating:1490, wins:3, losses:3 },
        { itemId:"i-gondola", rating:1460, wins:2, losses:4 }
      ]
    }
  ],
  follows: [
    { followerId:"u0", followeeId:"u1" },
    { followerId:"u0", followeeId:"u2" }
  ],
  likes: [
    // { userId:"u0", target:"comparison", id:"c-123" }
  ],
  comparisons: [
    // log of pairwise votes (winner, loser, etc.)
  ]
};
