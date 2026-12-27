export type Category = "Popular" | "Synthetics" | "Forex" | "Gold/Crypto/Oil" | "Indices";
export interface Instrument {
  id: string; symbol: string; name: string; category: Category;
  contractSize: number; pipSize: number; lotStep: number; minLot: number;
  exampleEntry: number; exampleStop: number; note?: string;
}
const fx = (symbol:string,name:string,entry:number,stop:number,pipSize=0.0001,contractSize=100000):Instrument =>
  ({id:symbol,symbol,name,category:"Forex",contractSize,pipSize,lotStep:0.01,minLot:0.01,exampleEntry:entry,exampleStop:stop});
const syn = (symbol:string,name:string,entry:number,stop:number):Instrument =>
  ({id:symbol.replace(/[^A-Za-z0-9]/g,""),symbol,name,category:"Synthetics",contractSize:1,pipSize:0.01,lotStep:0.001,minLot:0.001,exampleEntry:entry,exampleStop:stop,
    note:"Synthetic specs vary by broker. Verify contract size, tick value and lot step in your platform before trading."});

export const INSTRUMENTS: Instrument[] = [
  {id:"XAUUSD",symbol:"XAU/USD",name:"Gold",category:"Popular",contractSize:100,pipSize:0.01,lotStep:0.01,minLot:0.01,exampleEntry:2650,exampleStop:2640},
  {id:"BTCUSD",symbol:"BTC/USD",name:"Bitcoin",category:"Popular",contractSize:1,pipSize:1,lotStep:0.01,minLot:0.01,exampleEntry:50000,exampleStop:49000},
  {id:"XAGUSD",symbol:"XAG/USD",name:"Silver",category:"Gold/Crypto/Oil",contractSize:5000,pipSize:0.001,lotStep:0.01,minLot:0.01,exampleEntry:31,exampleStop:30.7},
  {id:"ETHUSD",symbol:"ETH/USD",name:"Ethereum",category:"Gold/Crypto/Oil",contractSize:1,pipSize:0.01,lotStep:0.01,minLot:0.01,exampleEntry:3500,exampleStop:3400},
  {id:"USOIL",symbol:"US Oil",name:"WTI Crude Oil",category:"Gold/Crypto/Oil",contractSize:1000,pipSize:0.01,lotStep:0.01,minLot:0.01,exampleEntry:70,exampleStop:69},
  fx("EURUSD","Euro / US Dollar",1.085,1.08),
  fx("GBPUSD","Pound / US Dollar",1.27,1.265),
  fx("USDJPY","US Dollar / Yen",155,154.5,0.01,100000),
  fx("AUDUSD","Australian Dollar / US Dollar",0.66,0.655),
  fx("USDCAD","US Dollar / Canadian Dollar",1.36,1.355),
  fx("USDCHF","US Dollar / Swiss Franc",0.88,0.875),
  fx("NZDUSD","New Zealand Dollar / US Dollar",0.61,0.605),
  fx("EURGBP","Euro / Pound",0.85,0.847),
  fx("GBPJPY","Pound / Yen",196,195.5,0.01,100000),
  ...[10,15,25,30,50,75,90,100].flatMap(v=>[
    syn(`Volatility ${v} Index`,`Volatility ${v}`,1000,990),
    syn(`Volatility ${v} (1s) Index`,`Volatility ${v} (1s)`,1000,990),
  ]),
  ...[300,500,600,900,1000].flatMap(v=>[
    syn(`Crash ${v} Index`,`Crash ${v}`,5000,4950),
    syn(`Boom ${v} Index`,`Boom ${v}`,5000,4950),
  ]),
  ...[10,25,50,75,100].map(v=>syn(`Jump ${v} Index`,`Jump ${v}`,2900,2850)),
  syn("Step Index","Step Index",1000,990),
  syn("Range Break 100 Index","Range Break 100",1000,990),
  syn("Range Break 200 Index","Range Break 200",1000,990),
  {id:"US30",symbol:"US30",name:"Dow Jones 30",category:"Indices",contractSize:1,pipSize:1,lotStep:0.01,minLot:0.01,exampleEntry:44000,exampleStop:43900},
  {id:"NAS100",symbol:"NAS100",name:"Nasdaq 100",category:"Indices",contractSize:1,pipSize:1,lotStep:0.01,minLot:0.01,exampleEntry:21000,exampleStop:20900},
  {id:"SPX500",symbol:"SPX500",name:"S&P 500",category:"Indices",contractSize:1,pipSize:0.1,lotStep:0.01,minLot:0.01,exampleEntry:6000,exampleStop:5990},
];
export const CATEGORIES: Category[] = ["Popular","Synthetics","Forex","Gold/Crypto/Oil","Indices"];
