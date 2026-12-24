import {useEffect,useRef,useState} from 'react';

export function useTimer(initial=90){
  const [remaining,setRemaining]=useState(initial);
  const [running,setRunning]=useState(false);
  const endAt=useRef(0);

  useEffect(()=>{
    if(!running) return undefined;
    const id=window.setInterval(()=>{
      const next=Math.max(0,Math.ceil((endAt.current-Date.now())/1000));
      setRemaining(next);
      if(next===0) setRunning(false);
    },200);
    return ()=>window.clearInterval(id);
  },[running]);

  const start=()=>{
    setRemaining(current=>{
      const next=current<=0?initial:current;
      endAt.current=Date.now()+next*1000;
      return next;
    });
    setRunning(true);
  };
  const pause=()=>{
    setRemaining(Math.max(0,Math.ceil((endAt.current-Date.now())/1000)));
    setRunning(false);
  };
  const reset=(seconds=initial)=>{
    endAt.current=0;
    setRunning(false);
    setRemaining(Math.max(0,seconds));
  };
  const adjust=seconds=>{
    setRemaining(current=>{
      const next=Math.max(0,current+seconds);
      if(running) endAt.current=Date.now()+next*1000;
      return next;
    });
  };
  return {remaining,running,start,pause,reset,adjust};
}
