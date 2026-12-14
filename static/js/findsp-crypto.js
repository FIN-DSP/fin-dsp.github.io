/* FIN-DSP E2E crypto — WebCrypto only, no third-party library.
 * Device keypair ECDH P-256; private key in IndexedDB non-extractable.
 * Per message: fresh AES-GCM-256 key encrypts payload; message key is
 * wrapped per recipient device via ECDH -> HKDF -> AES-GCM.
 * FIN-DSP via CTP Energy Software Group. */
(function(){ "use strict";
var subtle=window.crypto.subtle, enc=new TextEncoder(), dec=new TextDecoder();
function b64(buf){var b=new Uint8Array(buf),s="";for(var i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);return btoa(s);}
function unb64(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer;}
function idb(){return new Promise(function(res,rej){var r=indexedDB.open("findsp-msg",1);
  r.onupgradeneeded=function(){r.result.createObjectStore("keys");};
  r.onsuccess=function(){res(r.result);};r.onerror=function(){rej(r.error);};});}
function idbGet(k){return idb().then(function(db){return new Promise(function(res,rej){
  var q=db.transaction("keys").objectStore("keys").get(k);
  q.onsuccess=function(){res(q.result||null);};q.onerror=function(){rej(q.error);};});});}
function idbPut(k,v){return idb().then(function(db){return new Promise(function(res,rej){
  var q=db.transaction("keys","readwrite").objectStore("keys").put(v,k);
  q.onsuccess=function(){res();};q.onerror=function(){rej(q.error);};});});}

async function getDevice(){
  var d=await idbGet("device");
  if(d&&d.privateKey)return d;
  var pair=await subtle.generateKey({name:"ECDH",namedCurve:"P-256"},true,["deriveKey","deriveBits"]);
  var spki=await subtle.exportKey("spki",pair.publicKey);
  var jwk=await subtle.exportKey("jwk",pair.privateKey);
  var priv=await subtle.importKey("jwk",jwk,{name:"ECDH",namedCurve:"P-256"},false,["deriveKey","deriveBits"]);
  d={deviceId:window.crypto.randomUUID(),privateKey:priv,publicKeyB64:b64(spki),backupJwk:jwk};
  await idbPut("device",d); return d;
}
async function wrapFor(pubB64,rawKey){
  var pub=await subtle.importKey("spki",unb64(pubB64),{name:"ECDH",namedCurve:"P-256"},false,[]);
  var eph=await subtle.generateKey({name:"ECDH",namedCurve:"P-256"},true,["deriveBits"]);
  var bits=await subtle.deriveBits({name:"ECDH",public:pub},eph.privateKey,256);
  var hk=await subtle.importKey("raw",bits,"HKDF",false,["deriveKey"]);
  var kek=await subtle.deriveKey({name:"HKDF",hash:"SHA-256",salt:new Uint8Array(0),info:enc.encode("findsp-msg-wrap")},hk,{name:"AES-GCM",length:256},false,["encrypt"]);
  var iv=window.crypto.getRandomValues(new Uint8Array(12));
  var ct=await subtle.encrypt({name:"AES-GCM",iv:iv},kek,rawKey);
  var ephSpki=await subtle.exportKey("spki",eph.publicKey);
  return JSON.stringify({e:b64(ephSpki),iv:b64(iv.buffer),ct:b64(ct)});
}
async function unwrapWith(priv,wrapped){
  var w=JSON.parse(wrapped);
  var ephPub=await subtle.importKey("spki",unb64(w.e),{name:"ECDH",namedCurve:"P-256"},false,[]);
  var bits=await subtle.deriveBits({name:"ECDH",public:ephPub},priv,256);
  var hk=await subtle.importKey("raw",bits,"HKDF",false,["deriveKey"]);
  var kek=await subtle.deriveKey({name:"HKDF",hash:"SHA-256",salt:new Uint8Array(0),info:enc.encode("findsp-msg-wrap")},hk,{name:"AES-GCM",length:256},false,["decrypt"]);
  return subtle.decrypt({name:"AES-GCM",iv:new Uint8Array(unb64(w.iv))},kek,unb64(w.ct));
}
async function encryptPayload(payload,devices){ /* devices:[{device_id,public_key}] */
  var key=await subtle.generateKey({name:"AES-GCM",length:256},true,["encrypt","decrypt"]);
  var raw=await subtle.exportKey("raw",key);
  var iv=window.crypto.getRandomValues(new Uint8Array(12));
  var ct=await subtle.encrypt({name:"AES-GCM",iv:iv},key,enc.encode(JSON.stringify(payload)));
  var keys=[];
  for(var i=0;i<devices.length;i++)keys.push({device_id:devices[i].device_id,wrapped_key:await wrapFor(devices[i].public_key,raw)});
  return{ciphertext:b64(ct),iv:b64(iv.buffer),keys:keys};
}
async function decryptPayload(msg){ /* msg:{ciphertext,iv,keys:[{device_id,wrapped_key}]} */
  var d=await getDevice();
  var mine=(msg.keys||[]).filter(function(k){return k.device_id===d.deviceId;});
  if(!mine.length)throw new Error("locked");
  var raw=await unwrapWith(d.privateKey,mine[0].wrapped_key);
  var key=await subtle.importKey("raw",raw,{name:"AES-GCM"},false,["decrypt"]);
  var pt=await subtle.decrypt({name:"AES-GCM",iv:new Uint8Array(unb64(msg.iv))},key,unb64(msg.ciphertext));
  return JSON.parse(dec.decode(pt));
}
async function safetyNumber(devices){
  var pubs=devices.map(function(d){return d.public_key;}).sort().join("|");
  var hash=await subtle.digest("SHA-256",enc.encode(pubs));
  var n=[].slice.call(new Uint8Array(hash)).map(function(x){return String(x%100).padStart(2,"0");}).join("");
  return n.slice(0,20).replace(/(\d{4})(?=\d)/g,"$1 ");
}
async function makeBackup(passphrase){
  var d=await getDevice(); if(!d.backupJwk)throw new Error("no-backup-key");
  var salt=window.crypto.getRandomValues(new Uint8Array(16));
  var base=await subtle.importKey("raw",enc.encode(passphrase),"PBKDF2",false,["deriveKey"]);
  var kek=await subtle.deriveKey({name:"PBKDF2",salt:salt,iterations:600000,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["encrypt"]);
  var iv=window.crypto.getRandomValues(new Uint8Array(12));
  var ct=await subtle.encrypt({name:"AES-GCM",iv:iv},kek,enc.encode(JSON.stringify({deviceId:d.deviceId,jwk:d.backupJwk,publicKeyB64:d.publicKeyB64})));
  return{wrapped_key:JSON.stringify({iv:b64(iv.buffer),ct:b64(ct)}),kdf_salt:b64(salt.buffer),kdf_params:{iterations:600000}};
}
async function restoreBackup(backup,passphrase){
  var w=JSON.parse(backup.wrapped_key);
  var base=await subtle.importKey("raw",enc.encode(passphrase),"PBKDF2",false,["deriveKey"]);
  var kek=await subtle.deriveKey({name:"PBKDF2",salt:new Uint8Array(unb64(backup.kdf_salt)),iterations:(JSON.parse(backup.kdf_params||"{}").iterations||600000),hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["decrypt"]);
  var pt=await subtle.decrypt({name:"AES-GCM",iv:new Uint8Array(unb64(w.iv))},kek,unb64(w.ct));
  var data=JSON.parse(dec.decode(pt));
  var priv=await subtle.importKey("jwk",data.jwk,{name:"ECDH",namedCurve:"P-256"},false,["deriveKey","deriveBits"]);
  var d={deviceId:data.deviceId,privateKey:priv,publicKeyB64:data.publicKeyB64,backupJwk:data.jwk};
  await idbPut("device",d); return d;
}

async function encryptFile(buf){ /* ArrayBuffer -> ciphertext + key/iv for payload */
  var key=await subtle.generateKey({name:"AES-GCM",length:256},true,["encrypt","decrypt"]);
  var raw=await subtle.exportKey("raw",key);
  var iv=window.crypto.getRandomValues(new Uint8Array(12));
  var ct=await subtle.encrypt({name:"AES-GCM",iv:iv},key,buf);
  return{ciphertext:ct,keyB64:b64(raw),ivB64:b64(iv.buffer)};
}
async function decryptFile(ctBuf,keyB64,ivB64){
  var key=await subtle.importKey("raw",unb64(keyB64),{name:"AES-GCM"},false,["decrypt"]);
  return subtle.decrypt({name:"AES-GCM",iv:new Uint8Array(unb64(ivB64))},key,ctBuf);
}
window.FIN_DSP_CRYPTO={encryptFile:encryptFile,decryptFile:decryptFile,getDevice:getDevice,encryptPayload:encryptPayload,decryptPayload:decryptPayload,
  safetyNumber:safetyNumber,makeBackup:makeBackup,restoreBackup:restoreBackup};
})();
