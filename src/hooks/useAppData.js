import {useEffect,useState} from 'react';
import {loadData,saveData} from '../services/storage';
export function useAppData(){
 const [data,setData]=useState(loadData);
 useEffect(()=>{try{saveData(data)}catch(e){console.error('Unable to save progress',e)}},[data]);
 return [data,setData];
}
