import React from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
export default function AboutScreen(){
  return (<ScrollView style={s.page} contentContainerStyle={s.pad}>
    <Text style={s.h1}>Safety first</Text>
    <Text style={s.body}>This app is an educational position-sizing and journaling tool. It does not place trades, connect to any broker, or give financial advice, signals or profit guarantees.</Text>
    <Text style={s.body}>• Verify contract size, tick value, lot step and margin with your broker — specs differ, especially on synthetics.</Text>
    <Text style={s.body}>• If the exact size is below the minimum lot, skip the trade or widen the plan. Never force size.</Text>
    <Text style={s.body}>• Journal data stays on your device in v1. No account, no tracking, no ads.</Text>
    <Text style={s.body}>• Traders Connect is planned for a later version only with opt-in profiles, approximate area (never exact/live location), moderation, block/report and anti-scam rules.</Text>
    <Text style={s.body}>Analyse, plan the trade, then trade the plan.</Text>
  </ScrollView>);
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:"#0b1220"},pad:{padding:16},
  h1:{color:"#fff",fontSize:26,fontWeight:"800",marginBottom:12},
  body:{color:"#e6f0fa",fontSize:16,lineHeight:24,marginBottom:12}});
