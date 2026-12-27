import React, { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import CalculatorScreen from "./src/screens/CalculatorScreen";
import JournalScreen from "./src/screens/JournalScreen";
import AboutScreen from "./src/screens/AboutScreen";
import { loadJournal, saveJournal, type JournalEntry } from "./src/lib/journal";

type Tab="calculator"|"journal"|"about";
export default function App(){
  const [tab,setTab]=useState<Tab>("calculator");
  const [entries,setEntriesState]=useState<JournalEntry[]>([]);
  useEffect(()=>{ loadJournal().then(setEntriesState); },[]);
  const setEntries=(e:JournalEntry[])=>{ setEntriesState(e); saveJournal(e); };
  return (<View style={s.root}><StatusBar style="light"/>
    <View style={s.body}>
      {tab==="calculator"&&<CalculatorScreen onLog={e=>{setEntries([e,...entries]);setTab("journal");}}/>}
      {tab==="journal"&&<JournalScreen entries={entries} setEntries={setEntries}/>}
      {tab==="about"&&<AboutScreen/>}
    </View>
    <View style={s.tabs}>
      {([["calculator","Calculator"],["journal","Journal"],["about","Safety"]] as [Tab,string][]).map(([id,label])=>(
        <TouchableOpacity key={id} style={s.tab} onPress={()=>setTab(id)}>
          <Text style={[s.tabText,tab===id&&s.tabOn]}>{label}</Text></TouchableOpacity>))}
    </View></View>);
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:"#0b1220"},body:{flex:1},
  tabs:{flexDirection:"row",borderTopWidth:1,borderTopColor:"#22314d",paddingBottom:18,paddingTop:10},
  tab:{flex:1,alignItems:"center"},tabText:{color:"#9fb3c8",fontWeight:"600"},tabOn:{color:"#f5c542"}});
