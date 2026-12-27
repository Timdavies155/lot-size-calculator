import AsyncStorage from "@react-native-async-storage/async-storage";
export interface JournalEntry {
  id: string; createdAt: string; instrument: string;
  direction: "buy" | "sell" | "skip"; entry?: number; exit?: number;
  lotSize?: number; stopLoss?: number; takeProfit?: number;
  plannedRisk?: number; profitLoss?: number; setup?: string;
  emotion?: string; notes?: string; lesson?: string; closed: boolean;
}
const KEY = "lot-size-calculator.journal.v1";
export async function loadJournal(): Promise<JournalEntry[]> {
  try { const raw = await AsyncStorage.getItem(KEY); return raw ? JSON.parse(raw) : []; }
  catch { return []; }
}
export async function saveJournal(entries: JournalEntry[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(entries));
}
export function journalStats(entries: JournalEntry[]) {
  const closed = entries.filter(e=>e.closed && typeof e.profitLoss === "number");
  const wins = closed.filter(e=>(e.profitLoss ?? 0) > 0).length;
  const net = closed.reduce((s,e)=>s+(e.profitLoss ?? 0),0);
  return { total: entries.length, open: entries.filter(e=>!e.closed).length,
    closed: closed.length, winRate: closed.length ? wins/closed.length*100 : 0, net };
}
export function journalToCsv(entries: JournalEntry[]): string {
  const cols = ["createdAt","instrument","direction","entry","exit","lotSize","stopLoss","takeProfit","plannedRisk","profitLoss","setup","emotion","lesson","closed"] as const;
  const esc = (v:unknown)=>`"${String(v ?? "").replace(/"/g,'""')}"`;
  return [cols.join(","), ...entries.map(e=>cols.map(c=>esc(e[c])).join(","))].join("\n");
}
