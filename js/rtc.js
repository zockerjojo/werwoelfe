// Direkte Verbindungen zwischen allen Browsern (WebRTC). Firebase vermittelt nur den Aufbau.
const ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }, { urls: 'stun:stun.cloudflare.com:3478' }], bundlePolicy: 'max-bundle' };
export class Netz {
  constructor({ ich, sid, senden, onStream }) { this.ich = ich; this.sid = sid; this.senden = senden; this.onStream = onStream; this.p = new Map(); this.ton = null; this.bild = null; this.regel = () => ({ ton: false, bild: false }); this.uhr = setInterval(() => this.pruefen(), 4000); }
  abgleich(leute) {
    this.leute = leute;
    for (const [u, x] of this.p) if (!leute[u] || leute[u].sid !== x.sid) this.weg(u);
    for (const u of Object.keys(leute)) if (u !== this.ich && leute[u].sid && leute[u].on !== false && !this.p.has(u) && this.ich < u) this.anbieten(u, leute[u].sid);
    this.anwenden();
  }
  weg(u) { const x = this.p.get(u); if (!x) return; this.p.delete(u); x.pc.onconnectionstatechange = null; x.pc.close(); this.onStream(u, null); }
  neu(u, sid) {
    this.weg(u); const pc = new RTCPeerConnection(ICE); const x = { pc, sid, seit: Date.now(), stream: new MediaStream(), a: null, v: null }; this.p.set(u, x);
    pc.ontrack = (e) => { x.stream.addTrack(e.track); this.onStream(u, x.stream); };
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'connected') { x.ok = true; this.guete(x); } };
    return x;
  }
  async fertig(pc) { if (pc.iceGatheringState === 'complete') return; await new Promise((r) => { const t = setTimeout(r, 1800); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); r(); } }); }); }
  async anbieten(u, sid) {
    const x = this.neu(u, sid); try {
      x.a = x.pc.addTransceiver('audio', { direction: 'sendrecv' }).sender; x.v = x.pc.addTransceiver('video', { direction: 'sendrecv' }).sender; this.eins(u, x);
      await x.pc.setLocalDescription(await x.pc.createOffer()); await this.fertig(x.pc);
      if (this.p.get(u) === x) this.senden(u, { k: 'o', f: this.sid, an: sid, s: x.pc.localDescription.sdp });
    } catch (e) { console.warn('Angebot', e); }
  }
  async empfangen(u, m) {
    if (m.an !== this.sid) return; try {
      if (m.k === 'o') {
        const x = this.neu(u, m.f); await x.pc.setRemoteDescription({ type: 'offer', sdp: m.s });
        for (const t of x.pc.getTransceivers()) { t.direction = 'sendrecv'; if (t.receiver.track.kind === 'audio') x.a = t.sender; else x.v = t.sender; }
        this.eins(u, x); await x.pc.setLocalDescription(await x.pc.createAnswer()); await this.fertig(x.pc);
        if (this.p.get(u) === x) this.senden(u, { k: 'a', f: this.sid, an: m.f, s: x.pc.localDescription.sdp });
      } else { const x = this.p.get(u); if (x && x.sid === m.f && x.pc.signalingState === 'have-local-offer') await x.pc.setRemoteDescription({ type: 'answer', sdp: m.s }); }
    } catch (e) { console.warn('Verbindung', e); }
  }
  eins(u, x) {
    if (!x.a) return; const d = this.regel(u), a = d.ton ? this.ton : null, v = d.bild ? this.bild : null;
    if (x.la !== a) { x.la = a; x.a.replaceTrack(a).catch(() => {}); } if (x.lv !== v) { x.lv = v; x.v.replaceTrack(v).catch(() => {}); }
  }
  anwenden() { for (const [u, x] of this.p) this.eins(u, x); const n = this.p.size; if (this.n !== n) { this.n = n; for (const x of this.p.values()) if (x.ok) this.guete(x); } }
  // Je mehr Leute, desto kleiner das Bild, damit es kostenlos ohne Server geht.
  async guete(x) {
    const n = this.p.size, [kb, fps, klein] = n <= 5 ? [300, 20, 1] : n <= 10 ? [140, 15, 1.4] : [70, 10, 1.9];
    try { const q = x.v.getParameters(); if (q.encodings?.length) { Object.assign(q.encodings[0], { maxBitrate: kb * 1000, maxFramerate: fps, scaleResolutionDownBy: klein }); await x.v.setParameters(q); } const w = x.a.getParameters(); if (w.encodings?.length) { w.encodings[0].maxBitrate = 28000; await x.a.setParameters(w); } } catch { /* Browser kann es nicht, dann eben ohne */ }
  }
  pruefen() {
    for (const [u, x] of this.p) { const s = x.pc.connectionState, alt = Date.now() - x.seit; if (this.ich < u && this.leute?.[u]?.on !== false && (s === 'failed' || s === 'closed' || (s !== 'connected' && alt > 15000))) this.anbieten(u, x.sid); }
  }
// Lautstärke eines Mitspielers (0 bis 1), gemittelt über die Zeit seit der letzten Messung. Der Augenblickswert allein verpasst kurze Wörter.
  laut(u) { const x = this.p.get(u); if (!x) return 0; if (x.e !== undefined) return x.pegel || 0; const r = x.pc.getReceivers().find((q) => q.track?.kind === 'audio'); return r?.getSynchronizationSources?.()[0]?.audioLevel || 0; }
  messen() {
    for (const x of this.p.values()) {
      if (x.misst || x.pc.connectionState !== 'connected') { if (!x.misst) x.pegel = 0; continue; } const r = x.pc.getReceivers().find((q) => q.track?.kind === 'audio'); if (!r?.getStats) continue; x.misst = true;
      r.getStats().then((st) => { let s = null; st.forEach((q) => { if (q.type === 'inbound-rtp' && q.totalAudioEnergy !== undefined) s = q; }); if (s) { const e = s.totalAudioEnergy, d = s.totalSamplesDuration; if (x.e !== undefined) x.pegel = d > x.d ? Math.sqrt(Math.max(0, e - x.e) / (d - x.d)) : 0; /* kommt nichts mehr an, ist es still */ x.e = e; x.d = d; } }).catch(() => {}).finally(() => { x.misst = false; });
    }
  }
  ende() { clearInterval(this.uhr); for (const u of [...this.p.keys()]) this.weg(u); }
}
