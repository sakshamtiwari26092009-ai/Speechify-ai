const $ = id => document.getElementById(id);
let recorder, chunks = [], timerInterval, seconds = 0, recording = false;
const message = (text, type="") => { $("message").textContent=text; $("message").className="message "+type; };
$("micTab").onclick = () => { $("micTab").classList.add("active"); $("uploadTab").classList.remove("active"); $("micPane").classList.remove("hidden"); $("uploadPane").classList.add("hidden"); message(""); };
$("uploadTab").onclick = () => { $("uploadTab").classList.add("active"); $("micTab").classList.remove("active"); $("uploadPane").classList.remove("hidden"); $("micPane").classList.add("hidden"); message(""); };
function tick(){seconds++;$("timer").textContent=String(Math.floor(seconds/60)).padStart(2,"0")+":"+String(seconds%60).padStart(2,"0");}
$("recordBtn").onclick = async () => {
  if (!recording) {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { message("Your browser does not support microphone recording. Try the latest Chrome or Edge.","error"); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({audio:true});
      chunks=[]; recorder = new MediaRecorder(stream);
      recorder.ondataavailable = e => { if(e.data.size) chunks.push(e.data); };
      recorder.onstop = async () => {
        stream.getTracks().forEach(t=>t.stop());
        const blob = new Blob(chunks,{type:recorder.mimeType || "audio/webm"});
        await sendAudio(blob,"live-recording.webm");
      };
      recorder.start(); recording=true; seconds=0; $("timer").textContent="00:00";
      timerInterval=setInterval(tick,1000); $("recordBtn").textContent="Stop recording";
      $("recordTitle").textContent="Listening..."; $("recordHint").textContent="Speak clearly. Press stop when finished.";
      $("micIcon").classList.add("recording"); message("Recording in progress...");
    } catch(e) { message("Microphone permission was denied or no microphone was found. Allow access and try again.","error"); }
  } else {
    recording=false; clearInterval(timerInterval); recorder.stop(); $("recordBtn").disabled=true;
    $("recordBtn").textContent="Processing..."; $("micIcon").classList.remove("recording");
    $("recordTitle").textContent="Processing your speech"; $("recordHint").textContent="Please wait while we convert it to text.";
  }
};
async function sendAudio(blob, filename) {
  const form = new FormData(); form.append("audio",blob,filename); form.append("language",$("language").value);
  message("Converting audio to text. This may take a little while...");
  try {
    const response=await fetch("/transcribe",{method:"POST",body:form});
    const data=await response.json();
    if(!response.ok) throw new Error(data.error || "Transcription failed.");
    $("transcript").value=data.text; message("Transcription completed successfully!","success");
  } catch(e) { message(e.message,"error"); }
  finally {
    $("recordBtn").disabled=false; $("recordBtn").textContent="Start recording";
    $("recordTitle").textContent="Ready to listen?"; $("recordHint").textContent="Allow microphone access when your browser asks.";
    $("timer").textContent="00:00"; $("micIcon").classList.remove("recording");
  }
}
$("audioFile").onchange = () => { const f=$("audioFile").files[0]; $("fileName").textContent=f?f.name:"No file selected"; $("uploadBtn").disabled=!f; message(""); };
$("uploadBtn").onclick = async () => { const f=$("audioFile").files[0]; if(!f)return; $("uploadBtn").disabled=true; $("uploadBtn").textContent="Converting..."; await sendAudio(f,f.name); $("uploadBtn").disabled=false; $("uploadBtn").textContent="Convert audio to text"; };
$("copyBtn").onclick = async () => { if(!$("transcript").value.trim()){message("There is no text to copy yet.","error");return;} try{await navigator.clipboard.writeText($("transcript").value);message("Transcript copied!","success");}catch(e){message("Copy was blocked by your browser. Select and copy the text manually.","error");} };
$("downloadBtn").onclick = () => { const text=$("transcript").value;if(!text.trim()){message("There is no text to download yet.","error");return;}const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));a.download="speechify-transcript.txt";a.click();URL.revokeObjectURL(a.href); };
