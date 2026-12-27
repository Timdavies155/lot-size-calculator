import React, { useState } from "react";
import { Alert, ScrollView, Share, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { journalStats, journalToCsv, type JournalEntry } from "../lib/journal";

export default function JournalScreen({entries,setEntries}:{entries:JournalEntry[];setEntries:(e:JournalEntry[])=>void}) {
  const [instrument,setInstrument]=useState("XAU/USD");
  const [pl,setPl]=useState("");
  const [lesson,setLesson]=useState("");
  const stats=journalStats(entries);
  const add=()=>{ if(!instrument.trim())return;
    setEntries([{id:String(Date.now()),createdAt:new Date().toISOString(),instrument,
      direction:"buy",profitLoss:pl?parseFloat(pl):undefined,lesson:lesson||undefined,
      closed:!!pl},...entries]); setPl(""); setLesson(""); };
  const remove=(id:string)=>Alert.alert("Delete entry?","This cannot be undone.",
    [{text:"Cancel"},{text:"Delete",style:"destructive",onPress:()=>setEntries(entries.filter(e=>e.id!==id))}]);
  return (<ScrollView style={s.page} contentContainerStyle={s.pad}>
    <Text style={s.h1}>Trading Journal</Text>
    <Text style={s.sub}>Stored only on this device. Never enter passwords, account numbers or balances you do not need here.</Text>
    <View style={s.statsRow}>
      {[["Trades",String(stats.total)],["Win rate",`${stats.winRate.toFixed(0)}%`],
        ["Net P/L",`$${stats.net.toFixed(2)}`],["Open",String(stats.open)]].map(([k,v])=>(
        <View key={k} style={s.stat}><Text style={s.statValue}>{v}</Text><Text style={s.muted}>{k}</Text></View>))}
    </View>
    <Text style={s.label}>Instrument</Text>
    <TextInput style={s.input} value={instrument} onChangeText={setInstrument}/>
    <Text style={s.label}>Profit / loss $ (leave blank if still open)</Text>
    <TextInput style={s.input} value={pl} onChangeText={setPl} keyboardType="numbers-and-punctuation"/>
    <Text style={s.label}>Lesson</Text>
    <TextInput style={s.input} value={lesson} onChangeText={setLesson}/>
    <TouchableOpacity style={s.btn} onPress={add}><Text style={s.btnText}>Add journal entry</Text></TouchableOpacity>
    {entries.length>0?<TouchableOpacity style={s.btn2} onPress={()=>Share.share({message:journalToCsv(entries)})}>
      <Text style={s.btn2Text}>Export journal as CSV</Text></TouchableOpacity>:null}
    {entries.length===0?<View style={s.card}>
      <Text style={s.line}>No trades journaled yet 📓</Text>
      <Text style={s.muted}>Plan a trade in the Calculator and tap "Log this plan", or add your first entry above. Future you will thank present you.</Text>
    </View>:null}
    {entries.map(e=>(<View key={e.id} style={s.card}>
      <Text style={s.line}>{e.instrument} · {e.direction} · {e.closed?"closed":"open"}</Text>
      <Text style={s.muted}>{new Date(e.createdAt).toLocaleString()}</Text>
      {e.lotSize!==undefined?<Text style={s.line}>Lot {e.lotSize} · planned risk ${e.plannedRisk ?? "-"}</Text>:null}
      {e.profitLoss!==undefined?<Text style={s.line}>P/L ${e.profitLoss.toFixed(2)}</Text>:null}
      {e.lesson?<Text style={s.muted}>{e.lesson}</Text>:null}
      <TouchableOpacity onPress={()=>remove(e.id)}><Text style={s.del}>Delete</Text></TouchableOpacity>
    </View>))}
  </ScrollView>);
}
const s=StyleSheet.create({
  page:{flex:1,backgroundColor:"#0b1220"},pad:{padding:16,paddingBottom:40},
  h1:{color:"#fff",fontSize:26,fontWeight:"800"},sub:{color:"#9fb3c8",marginVertical:8},
  card:{backgroundColor:"#16233a",borderRadius:14,padding:14,marginTop:12},
  line:{color:"#e6f0fa",marginTop:4},muted:{color:"#9fb3c8",marginTop:4},del:{color:"#ffb4a2",marginTop:8},
  label:{color:"#9fb3c8",marginTop:12,marginBottom:4},
  input:{backgroundColor:"#16233a",color:"#fff",borderRadius:10,padding:12,fontSize:16},
  btn:{backgroundColor:"#f5c542",borderRadius:12,padding:14,marginTop:16,alignItems:"center"},
  btnText:{color:"#111",fontWeight:"800"},
  btn2:{borderWidth:1,borderColor:"#f5c542",borderRadius:12,padding:14,marginTop:10,alignItems:"center"},
  btn2Text:{color:"#f5c542",fontWeight:"700"},
  statsRow:{flexDirection:"row",gap:8,marginTop:12},
  stat:{flex:1,backgroundColor:"#16233a",borderRadius:14,padding:12,alignItems:"center"},
  statValue:{color:"#f5c542",fontSize:19,fontWeight:"900"}});
