import React, { useRef, useState } from "react";
import { PanResponder, StyleSheet, Text, View } from "react-native";
import { theme } from "../theme";
/** Dependency-free risk slider, 0.1%–5% in 0.1 steps. Red zone above 2%. */
export default function RiskSlider({value,onChange}:{value:number;onChange:(v:number)=>void}) {
  const [width,setWidth]=useState(1);
  const widthRef=useRef(1);
  const setFromX=(x:number)=>{
    const pct=Math.max(0,Math.min(1,x/widthRef.current));
    onChange(Math.round((0.1+pct*4.9)*10)/10);
  };
  const pan=useRef(PanResponder.create({
    onStartShouldSetPanResponder:()=>true,
    onMoveShouldSetPanResponder:()=>true,
    onPanResponderGrant:e=>setFromX(e.nativeEvent.locationX),
    onPanResponderMove:e=>setFromX(e.nativeEvent.locationX),
  })).current;
  const frac=(value-0.1)/4.9;
  const danger=value>2;
  return (<View>
    <View style={s.head}>
      <Text style={s.label}>Risk per trade</Text>
      <Text style={[s.value,danger&&{color:theme.danger}]}>{value.toFixed(1)}%{danger?" — aggressive":""}</Text>
    </View>
    <View style={s.track} accessibilityRole="adjustable"
      accessibilityLabel={`Risk per trade ${value.toFixed(1)} percent`}
      accessibilityValue={{min:0.1,max:5,now:value}}
      onLayout={e=>{setWidth(e.nativeEvent.layout.width);widthRef.current=e.nativeEvent.layout.width;}}
      {...pan.panHandlers}>
      <View style={[s.redZone,{left:`${(2-0.1)/4.9*100}%`}]} />
      <View style={[s.fill,{width:width*frac,backgroundColor:danger?theme.danger:theme.gold}]} />
      <View style={[s.thumb,{left:Math.max(0,width*frac-14)}]} />
    </View>
    <View style={s.scale}><Text style={s.muted}>0.1% safe</Text><Text style={s.muted}>1%</Text><Text style={s.muted}>2%</Text><Text style={s.muted}>5%</Text></View>
  </View>);
}
const s=StyleSheet.create({
  head:{flexDirection:"row",justifyContent:"space-between",marginTop:16,marginBottom:8},
  label:{color:theme.muted},value:{color:theme.gold,fontWeight:"800",fontSize:16},
  track:{height:28,borderRadius:14,backgroundColor:theme.surface,overflow:"hidden",justifyContent:"center"},
  redZone:{position:"absolute",right:0,top:0,bottom:0,backgroundColor:"rgba(255,90,90,0.18)"},
  fill:{position:"absolute",left:0,top:0,bottom:0},
  thumb:{position:"absolute",width:28,height:28,borderRadius:14,backgroundColor:"#fff",borderWidth:3,borderColor:theme.gold},
  scale:{flexDirection:"row",justifyContent:"space-between",marginTop:4},
  muted:{color:theme.muted,fontSize:11}});
