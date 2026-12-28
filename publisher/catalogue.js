/* PREVIEW DATA. On Squarespace this list comes from the client's shop.
   Real: titles, covers and category sizes. Guessed for the preview: prices, which books are Top Picks,
   and the age groups of the first four books. "slot" entries stand in for books I haven't seen. */
const SHOP={whatsapp:'971509131013',email:'tahira@mandoosaltahira.com',currency:'AED'};
const GROUPS=[
  {id:'3-6',name:'Ages 3-6',from:3,to:6,hue:92,say:'Picture books to read together',size:6},
  {id:'6-9',name:'Ages 6-9',from:6,to:9,hue:55,say:'First books to read alone',size:11},
  {id:'8-13',name:'Ages 8-13',from:8,to:13,hue:5,say:'Adventures with chapters',size:16},
  {id:'teen',name:'Teens 13+',from:13,to:17,hue:300,say:'Bigger questions, braver stories',size:48},
  {id:'adult',name:'Adults',from:18,to:99,hue:165,say:'Novels for grown-up readers',size:12}];
const KM='Khalti Moza', P={Paperback:45,Hardcover:65};
const BOOKS=[
  {id:'n1',title:'The Walled Garden',d:'A novel about discovering the beauty of modesty, boundaries and the heart.',g:['adult']},
  {id:'n3',title:'What We Carry',d:'Two boys. One Friday. Two endings.',g:['teen']},
  {id:'b1',title:"The Auntie Who Wouldn't Budge",series:KM,d:"Screen-loving Hessa is sent to her aunt's house for the holidays and swaps her tablet for sand, a bossy goat and real adventure.",g:['8-13']},
  {id:'n4',title:'Recite It to Me',d:"The life of 'Abdullah ibn Mas'ud. Book three of Companions of the Qur'an.",g:['teen']},
  {id:'n2',title:'Mubashar & Baji T and the Secret of the Key',d:'A quad bike, a golden key and a trail across the dunes.',g:['8-13']},
  {id:'b2',title:'The Runaway Falcon',series:KM,d:"Khalti Moza's prized falcon vanishes just before the big desert race. Can Hessa find him in time?",g:['8-13']},
  {id:'b3',title:'The Honey of Hatta',series:KM,d:"A letter from an old beekeeper sends them into the Hatta mountains to save the bees, the honey and the village's ancient water channel.",g:['8-13']},
  {id:'b4',title:'The Robot Camel Jockeys',series:KM,d:'The robot jockeys keep running out of battery in the desert. Khalti Moza and Hessa have one day to fix them before the biggest race of the year.',g:['8-13']},
  {id:'b5',title:'The Baby Under the Lemon Tree',series:KM,d:'A baby is found beneath the old lemon tree, and Khalti Moza gathers the whole neighbourhood to care for her.',g:['8-13']}
].map(b=>({...b,img:COVER[b.id],prices:P,pick:true}));
/* empty slots up to the shop's real numbers: 95 books, two of them without an age group */
{ const slot=(g,i)=>{const h=g?g.hue:230,s=i%3,shape=['<circle cx="150" cy="250" r="86"/>','<path d="M64 336V214a86 86 0 0 1 172 0v122z"/>','<path d="M150 150 240 250 150 350 60 250z"/>'][s];
    return{id:`s-${g?g.id:'none'}-${i}`,slot:true,title:'Waiting for a book',d:'This space fills itself from the Squarespace shop.',g:g?[g.id]:[],prices:{},
      img:'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 450" width="300" height="450"><path d="M0 0h300v450H0z" fill="oklch(.86 .1 ${h})"/><g fill="oklch(.78 .14 ${h})">${shape}</g><text x="150" y="410" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="20" fill="#17102b">Cover from the shop</text></svg>`)};};
  for(const g of GROUPS){const have=BOOKS.filter(b=>b.g.includes(g.id)).length;for(let i=have;i<g.size;i++)BOOKS.push(slot(g,i));}
  BOOKS.push(slot(null,0),slot(null,1)); }
