import React, { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { CATEGORIES, INSTRUMENTS, type Category, type Instrument } from "../lib/instruments";
import { calculateLotSize, riskTable } from "../lib/calculator";
import type { JournalEntry } from "../lib/journal";
import RiskSlider from "../components/RiskSlider";

const num = (s:string)=>{ const n=parseFloat(s.replace(/,/g,"")); return Number.isFinite(n)?n:0; };

export default function CalculatorScreen({onLog}:{onLog:(e:JournalEntry)=>void}) {
  const [category,setCategory]=useState<Category>("Popular");
  const [instrument,setInstrument]=useState<Instrument>(INSTRUMENTS[0]);
  const [balance,setBalance]=useState("1000");
  const [risk,setRisk]=useState("1");
  const [entry,setEntry]=useState(String(INSTRUMENTS[0].exampleEntry));
  const [stop,setStop]=useState(String(INSTRUMENTS[0].exampleStop));
  const [tp,setTp]=useState("");
  const [leverage,setLeverage]=useState("100");
  const [contract,setContract]=useState("");
  const result=useMemo(()=>calculateLotSize(instrument,{
    balance:num(balance),riskPercent:num(risk),entry:num(entry),stopLoss:num(stop),
    takeProfit:num(tp)||undefined,leverage:num(leverage)||undefined,
    contractSizeOverride:num(contract)||undefined}),[instrument,balance,risk,entry,stop,tp,leverage,contract]);
  const table=useMemo(()=>riskTable(instrument,{balance:num(balance),entry:num(entry),stopLoss:num(stop)}),
    [instrument,balance,entry,stop]);
  const pick=(i:Instrument)=>{setInstrument(i);setEntry(String(i.exampleEntry));setStop(String(i.exampleStop));setTp("");};
  return (<View style={{flex:1}}>
    <ScrollView style={s.page} contentContainerStyle={s.pad}>
      <Text style={s.h1}>Lot Size Calculator</Text>
      <Text style={s.sub}>Plan the trade. Size by risk, never by hope. Example prices only — enter your live levels.</Text>
      <View style={s.row}>{CATEGORIES.map(c=>(
        <TouchableOpacity key={c} onPress={()=>setCategory(c)} style={[s.chip,category===c&&s.chipOn]}>
          <Text style={category===c?s.chipTextOn:s.chipText}>{c}</Text></TouchableOpacity>))}</View>
      <View style={s.row}>{INSTRUMENTS.filter(i=>i.category===category).map(i=>(
        <TouchableOpacity key={i.id} onPress={()=>pick(i)} style={[s.chip,instrument.id===i.id&&s.chipOn]}>
          <Text style={instrument.id===i.id?s.chipTextOn:s.chipText}>{i.symbol}</Text></TouchableOpacity>))}</View>
      {instrument.note?<Text style={s.warn}>{instrument.note}</Text>:null}
      <Field label="Account balance ($)" value={balance} onChange={setBalance}/>
      <RiskSlider value={Math.min(5,Math.max(0.1,num(risk)||1))} onChange={v=>setRisk(String(v))}/>
      <Field label="Entry price" value={entry} onChange={setEntry}/>
      <Field label="Stop loss" value={stop} onChange={setStop}/>
      <Field label="Take profit (optional)" value={tp} onChange={setTp}/>
      <Field label="Leverage (optional, for margin)" value={leverage} onChange={setLeverage}/>
      <Field label={`Contract size override (default ${instrument.contractSize})`} value={contract} onChange={setContract}/>
      <View style={s.card}>
        <Text style={s.big}>{result.belowMinimum?"Below minimum lot":`${result.lotSize.toFixed(3)} lots`}</Text>
        <Text style={s.line}>Money at risk: ${result.moneyAtRisk.toFixed(2)} of ${result.riskAmount.toFixed(2)} planned</Text>
        <Text style={s.line}>Stop distance: {result.stopDistance} ({result.stopPips} pips/points)</Text>
        <Text style={s.line}>Pip/point value: ${result.pipValue.toFixed(2)}</Text>
        {result.margin!==null?<Text style={s.line}>Approx. margin: ${result.margin.toFixed(2)}</Text>:null}
        {result.potentialProfit!==null?<Text style={s.line}>Potential profit: ${result.potentialProfit.toFixed(2)} (1:{result.rewardToRisk})</Text>:null}
        {result.warnings.map(w=><Text key={w} style={s.warn}>{w}</Text>)}
      </View>
      <TouchableOpacity style={s.btn} onPress={()=>onLog({
        id:String(Date.now()),createdAt:new Date().toISOString(),instrument:instrument.symbol,
        direction:"buy",entry:num(entry),lotSize:result.lotSize,stopLoss:num(stop),
        takeProfit:num(tp)||undefined,plannedRisk:result.moneyAtRisk,closed:false})}>
        <Text style={s.btnText}>Log this plan to journal</Text></TouchableOpacity>
      <Text style={s.h2}>Risk comparison</Text>
      {table.map(t=><Text key={t.riskPercent} style={s.line}>
        {t.riskPercent}% → {t.lotSize.toFixed(3)} lots, risk ${t.moneyAtRisk.toFixed(2)}, 10-loss drawdown ${t.drawdown10Losses.toFixed(2)}</Text>)}
      <Text style={s.foot}>Educational tool only. Not financial advice. Verify broker contract specs before trading.</Text>
    </ScrollView>
    <View style={s.sticky} accessibilityLabel={`Recommended lot size ${result.lotSize}, money at risk ${result.moneyAtRisk} dollars`}>
      <View><Text style={s.stickyLabel}>{instrument.symbol} · risk {risk}%</Text>
      <Text style={s.stickyLot}>{result.belowMinimum?"Below minimum":`${result.lotSize.toFixed(3)} lots`}</Text></View>
      <Text style={s.stickyRisk}>Risk ${result.moneyAtRisk.toFixed(2)}</Text>
    </View></View>);
}
function Field({label,value,onChange}:{label:string;value:string;onChange:(v:string)=>void}) {
  return (<View style={s.field}><Text style={s.label}>{label}</Text>
    <TextInput style={s.input} value={value} onChangeText={onChange} keyboardType="decimal-pad" accessibilityLabel={label} placeholderTextColor="#7d93ab"/></View>);
}
const s=StyleSheet.create({
  page:{flex:1,backgroundColor:"#0b1220"},pad:{padding:16,paddingBottom:40},
  h1:{color:"#fff",fontSize:26,fontWeight:"800"},h2:{color:"#fff",fontSize:18,fontWeight:"700",marginTop:20},
  sub:{color:"#9fb3c8",marginVertical:8},row:{flexDirection:"row",flexWrap:"wrap",gap:8,marginVertical:6},
  chip:{borderWidth:1,borderColor:"#335",borderRadius:16,paddingHorizontal:10,paddingVertical:6},
  chipOn:{backgroundColor:"#f5c542",borderColor:"#f5c542"},chipText:{color:"#cfe3f5"},chipTextOn:{color:"#111",fontWeight:"700"},
  field:{marginTop:10},label:{color:"#9fb3c8",marginBottom:4},
  input:{backgroundColor:"#16233a",color:"#fff",borderRadius:10,padding:12,fontSize:16},
  card:{backgroundColor:"#16233a",borderRadius:14,padding:16,marginTop:16},
  big:{color:"#f5c542",fontSize:32,fontWeight:"800"},line:{color:"#e6f0fa",marginTop:6},
  warn:{color:"#ffb4a2",marginTop:8},btn:{backgroundColor:"#f5c542",borderRadius:12,padding:14,marginTop:16,alignItems:"center"},
  btnText:{color:"#111",fontWeight:"800"},foot:{color:"#7d93ab",marginTop:24,fontSize:12},
  sticky:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",
    backgroundColor:"#f5c542",paddingHorizontal:18,paddingVertical:12},
  stickyLabel:{color:"#5c4300",fontSize:12,fontWeight:"700"},
  stickyLot:{color:"#111",fontSize:24,fontWeight:"900"},
  stickyRisk:{color:"#111",fontSize:17,fontWeight:"800"}});
