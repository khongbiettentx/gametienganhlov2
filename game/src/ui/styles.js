export const UI_CSS = `
#ui{position:fixed;left:0;top:0;width:1280px;height:720px;transform-origin:0 0;pointer-events:none;
 font-family:'Segoe UI',Roboto,Arial,sans-serif;color:#f4efe2;user-select:none;z-index:10}
#ui *{box-sizing:border-box}
#ui .hidden{display:none!important}
#ui button{font-family:inherit;cursor:pointer;pointer-events:auto;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.panel{background:linear-gradient(180deg,rgba(16,22,30,.9),rgba(10,14,20,.88));border:2px solid #cfa346;border-radius:8px;box-shadow:inset 0 0 0 1px rgba(255,228,148,.22),0 8px 28px rgba(0,0,0,.58)}
/* HUD gọn 1 hàng theo mục 3 KE_HOACH_NANG_CAP.md — không đè nút âm thanh/nội tại */
#hud{position:absolute;left:0;top:0;width:100%;height:132px;pointer-events:none}
.hpwrap{position:absolute;top:12px;width:210px}
.hpwrap.team-left{left:16px}
.hpwrap.enemy-left{left:236px}
.hpname{font-family:'Noto Serif',Georgia,serif;font-size:12px;font-weight:700;color:#fff2cc;text-shadow:0 1px 3px #000;margin-bottom:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;padding:2px 8px;border-radius:5px;background:rgba(10,15,28,.82);border:1px solid rgba(216,178,74,.45)}
.hpframe{position:relative;padding:2px;border-radius:5px;background:linear-gradient(180deg,#5c4014,#2b1c08);border:1.5px solid #e6be5c;box-shadow:0 3px 10px rgba(0,0,0,.6)}
.hpbar{height:16px;background:#0b111b;border-radius:3px;overflow:hidden;position:relative}
.hpdmg,.hpfill{position:absolute;top:0;bottom:0;left:0;width:100%}
.hpdmg{background:linear-gradient(180deg,#fff2a6,#f0b028);transition:width .7s ease .2s;z-index:1}
.hpdmg.instant{transition:none}
.hpfill{transition:width .16s ease-out;background:linear-gradient(180deg,#7dff9e,#1b7a35);z-index:2}
.hpwrap.enemy-left .hpfill{background:linear-gradient(180deg,#ff8070,#a91d1d)}
.hptext{position:absolute;inset:0;text-align:center;font-size:11px;line-height:16px;font-weight:700;color:#fff;text-shadow:0 1px 2px #000;z-index:4}
@keyframes hpshake{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}50%{transform:translateX(4px)}75%{transform:translateX(-2px)}}
.hpframe.hit-shake{animation:hpshake .22s ease}
/* Thanh Nộ (Rage), Nút Tuyệt Kỹ & Trạng thái */
#ragewrap{position:absolute;left:16px;top:64px;width:270px;display:flex;align-items:center;gap:6px;pointer-events:auto}
#ragebar{flex:1;height:14px;background:rgba(10,14,20,.92);border:1.5px solid #c97a2b;border-radius:7px;overflow:hidden;position:relative}
#ragefill{height:100%;width:0%;background:linear-gradient(90deg,#f57c00,#ffca28,#fff176);transition:width .22s ease-out}
#ragetext{position:absolute;inset:0;font-size:10px;line-height:12px;text-align:center;font-weight:800;color:#fff;text-shadow:0 1px 2px #000}
#ultbtn{padding:3px 9px;border-radius:7px;border:1.5px solid #6c7d8f;background:#1b2633;color:#98a6b5;font-size:11px;font-weight:800;white-space:nowrap}
#ultbtn.ready{background:linear-gradient(180deg,#d9480f,#8f1d0b);border-color:#fff0a6;color:#fff8d6;box-shadow:0 0 12px rgba(255,152,0,.85);animation:parrypulse .55s ease-in-out infinite alternate}
#ultbtn:disabled{cursor:default}
#statuses{position:absolute;left:294px;top:62px;display:flex;gap:5px;pointer-events:none;flex-wrap:wrap;max-width:210px}
#skillbar{position:absolute;right:16px;top:92px;display:flex;flex-direction:column;gap:4px;padding:8px 10px;border-radius:8px;background:rgba(10,16,28,.95);border:1.5px solid #cfa346;pointer-events:none;max-width:380px;z-index:26;box-shadow:0 8px 24px rgba(0,0,0,.78)}
.skrow{display:flex;flex-wrap:wrap;gap:4px}
.skchip{padding:2px 7px;border-radius:6px;font-size:11px;font-weight:700;background:rgba(12,18,26,.85);border:1px solid #4d6278;color:#d6e9ff;white-space:nowrap}
.skchip.ult{border-color:#ffd34a;color:#ffe694;background:rgba(58,24,10,.88)}
.skchip.pas{border-color:#69b88a;color:#c9f7dc;background:rgba(14,36,24,.88)}
#qexplain{position:absolute;left:0;right:0;top:-74px;padding:5px 12px;border-radius:7px;background:rgba(48,14,18,.94);border:1.5px solid #ff7a7a;color:#ffe2e2;font-size:13px;font-weight:700;box-shadow:0 3px 10px rgba(0,0,0,.6);pointer-events:none}
.stbadge{padding:2px 8px;border-radius:10px;font-size:11px;font-weight:800;white-space:nowrap}
.stbadge.poison{background:rgba(36,92,38,.92);border:1px solid #69f0ae;color:#b9f6ca}
.stbadge.ward{background:rgba(28,62,110,.92);border:1px solid #64b5f6;color:#bbdefb}
#score{position:absolute;left:50%;top:10px;transform:translateX(-50%);padding:4px 14px;text-align:center;min-width:236px;display:flex;flex-direction:column;align-items:center;gap:2px}
#stagebadge{display:inline-block;font-family:'Noto Serif',Georgia,serif;background:linear-gradient(180deg,#b82925,#751414);border:1px solid #f0cb6e;color:#fff0b3;font-size:11px;font-weight:700;padding:1px 10px;border-radius:10px;letter-spacing:.4px}
#spirit-gems{display:flex;gap:4px;margin:2px 0}
.sgem{width:13px;height:13px;border-radius:50%;background:rgba(30,41,59,.9);border:1.5px solid #64748b;display:inline-block}
.sgem.on{background:radial-gradient(circle,#f5d0fe,#9333ea);border-color:#fde047;box-shadow:0 0 8px rgba(192,132,252,.9)}
#scoreline{font-size:11px;color:#d6ccb4}
#score b{font-size:14px;color:#ffd954}
#combo{font-size:11px;color:#9fe8ff;font-weight:700}
/* toast phiên âm, banner cặp đấu & banner chuyển ải */
#matchup{position:absolute;left:36px;top:102px;padding:4px 14px;border-radius:6px;background:rgba(14,20,28,.88);border:1px solid #cfa346;font-family:'Noto Serif',Georgia,serif;font-size:14px;font-weight:700;color:#ffe694;letter-spacing:.3px;box-shadow:0 3px 10px rgba(0,0,0,.5);white-space:nowrap}
#toast{position:absolute;left:50%;top:114px;transform:translateX(-50%);padding:6px 20px;text-align:center;min-width:280px;max-width:600px}
#toast .w{font-family:'Noto Serif',Georgia,serif;font-size:24px;font-weight:700;color:#ffe38a}
#toast .p{font-size:15px;color:#9fe8ff}
#toast .m{font-size:15px}
#banner{position:absolute;left:50%;top:170px;transform:translateX(-50%);padding:12px 32px;text-align:center;font-family:'Srisakdi','Charm','Noto Serif',Georgia,serif;font-size:30px;font-weight:700;color:#ffe694;letter-spacing:.6px;text-shadow:0 3px 8px #000}
/* khu hỏi đáp câu nhanh ở giữa đáy (không đè góc trái & vòng cung góc phải) */
#quiz{position:absolute;left:325px;right:345px;bottom:14px;height:auto;min-height:118px;max-height:178px;padding:8px 14px 10px}
#timerbar{height:8px;background:rgba(255,255,255,.15);border-radius:4px;overflow:hidden}
#timerfill{height:100%;width:100%;background:#5be37d;transition:background .2s}
#qrow{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px 8px;min-height:34px;height:auto;margin-top:4px;margin-bottom:6px}
#qtext{font-size:17px;font-weight:700;line-height:1.25;flex:1 1 200px;min-width:160px;overflow:hidden;white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
#qtext small{font-size:14px;color:#bcb8a8;font-weight:400}
#qcue{order:4;font-size:11.5px;font-weight:800;padding:1px 9px;border-radius:10px;white-space:nowrap;letter-spacing:.3px;max-width:100%;overflow:hidden;text-overflow:ellipsis}
#qcue:empty{display:none}
#qcue.combo{background:rgba(94,200,255,.18);border:1px solid #5ec8ff;color:#bff0ff}
#qcue.parry{background:linear-gradient(180deg,#a87810,#6e4906);border:1px solid #fff0a6;color:#fff6cc;box-shadow:0 0 12px rgba(255,217,84,.65);animation:parrypulse .55s ease-in-out infinite alternate}
#qcue.boss{background:linear-gradient(180deg,#9c1438,#52081b);border:1.5px solid #ff8aa8;color:#ffe0e8;box-shadow:0 0 14px rgba(255,64,110,.8);animation:parrypulse .45s ease-in-out infinite alternate}
#itembar{position:absolute;left:-310px;bottom:84px;display:flex;gap:6px;pointer-events:auto;align-items:center}
#actionbar{position:fixed;right:16px;bottom:12px;width:320px;height:286px;pointer-events:none;z-index:22}
.spbtn.pos-pot{right:14px;bottom:182px}
.spbtn.pos-guard{right:26px;bottom:138px}
.spbtn.pos-basic{right:112px;bottom:158px}
.spbtn.pos-s1{right:156px;bottom:118px}
.spbtn.pos-s2{right:158px;bottom:66px}
.spbtn.pos-s3{right:134px;bottom:14px}
.spbtn.shield-btn{right:148px;bottom:228px;background:linear-gradient(180deg,#b45309,#78350f);border-color:#fde047;color:#fef9c3;animation:parrypulse .55s ease-in-out infinite alternate}
#rightctrl{position:absolute;right:16px;top:12px;display:flex;gap:6px;pointer-events:auto;z-index:25}
#audiobar{position:absolute;right:16px;bottom:680px;z-index:18;display:flex;gap:6px;pointer-events:auto}
/* Đưa nút audio lên góc dưới phải ngoài trận / hoặc góc trên gọn không đè #rightctrl */
#audiobar{top:auto;bottom:auto;right:16px;top:52px;z-index:18}
.ctrlbtn{padding:5px 10px;border-radius:8px;border:1.5px solid #e6be5c;background:rgba(15,23,42,.92);color:#fef3c7;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap}
.ctrlbtn.active{background:#14532d;border-color:#4ade80;color:#dcfce7}
.ctrlbtn.flee{background:#7f1d1d;border-color:#fca5a5;color:#fee2e2}
#spiritbadge{font-size:11px;font-weight:800;color:#f5d0fe}
/* Cây kỹ năng (B7) */
.sk-points{padding:4px 12px;border-radius:10px;background:#78350f;border:1.5px solid #fbbf24;color:#fef3c7;font-size:13px;font-weight:800}
.sk-board{position:relative;flex:1;min-height:380px;background:radial-gradient(circle at 50% 35%,rgba(30,41,59,.8),rgba(9,14,24,.95));border:1.5px solid #475569;border-radius:12px;overflow:hidden}
.sk-lines{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.sk-node{position:absolute;transform:translate(-50%,-50%);width:118px;padding:8px 6px;border-radius:14px;border:2.5px solid #64748b;background:#1e293b;color:#f1f5f9;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;transition:transform .14s,border-color .14s}
.sk-node.unlocked{border-color:#34d399;background:#064e3b}
.sk-node.can-up{border-color:#facc15;box-shadow:0 0 14px rgba(250,204,21,.5)}
.sk-node:hover{transform:translate(-50%,-50%) scale(1.06)}
.sk-node img{width:38px;height:38px;object-fit:contain}
.sk-node-name{font-size:12px;font-weight:800;text-align:center}
.sk-node-lv{font-size:11px;color:#fde68a;font-weight:700}
.sk-infobar{padding:8px 12px;border-radius:8px;background:rgba(15,23,42,.92);border:1px solid #d97706;color:#fef3c7;font-size:13px;font-weight:700}
/* Popup Chiến thắng / Thất bại / Lên cấp / Ôn từ sai (B7) */
.pop-result{left:290px!important;top:64px!important;width:700px!important;max-height:590px!important;overflow:auto!important;display:flex;flex-direction:column;align-items:center;gap:10px;padding:24px 26px 18px!important}
.pop-card{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:540px;padding:24px;border-radius:16px;background:rgba(15,23,42,.97);border:2.5px solid #fbbf24;display:flex;flex-direction:column;align-items:center;gap:12px;pointer-events:auto;box-shadow:0 18px 54px rgba(0,0,0,.9)}
.pop-card.purple{border-color:#c084fc}
.pop-card.lose{border-color:#ef4444}
.pop-badge{padding:6px 26px;border-radius:10px;font-size:22px;font-weight:800;letter-spacing:.8px;border:2px solid #fde047;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.5)}
.pop-badge.win{background:#15803d}
.pop-badge.lose{background:#991b1b}
.pop-badge.purple{background:#6d28d9}
.pop-hero{width:108px;height:108px;object-fit:contain;filter:drop-shadow(0 6px 12px rgba(0,0,0,.7))}
.pop-box{width:100%;padding:10px 14px;border-radius:10px;border:1.5px solid #d97706;background:rgba(9,14,24,.88);color:#fef3c7;text-align:center;font-size:15px;font-weight:700;line-height:1.5}
.pop-btn{padding:9px 28px;border-radius:10px;border:2px solid #fde047;color:#fff;font-size:16px;font-weight:800}
.pop-btn.purple{background:#6d28d9}
.rev-opts{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%}
.rev-opt{padding:10px;border-radius:8px;border:1.5px solid #94a3b8;background:#1e293b;color:#f8fafc;font-size:14px;font-weight:700}
.rev-opt:hover{border-color:#fde047;background:#334155}
.rev-word{font-size:24px;color:#fde047;font-weight:800}
.rev-msg{font-size:14px;color:#fecaca;font-weight:700;min-height:20px}
/* Hộp thoại cốt truyện Boss / Kết thúc (Mục 7) */
.story-dlg{pointer-events:auto;background:rgba(2,6,23,.48);z-index:68}
.story-box{position:absolute;left:220px;right:220px;bottom:28px;padding:18px 24px;display:flex;flex-direction:column;gap:10px;border:2px solid #e6be5c;background:rgba(11,18,32,.96)}
.story-head{display:flex;justify-content:space-between;align-items:center}
.story-speaker{font-family:'Noto Serif',Georgia,serif;font-size:19px;font-weight:800;color:#fde047}
.story-text{font-size:16px;line-height:1.55;color:#f1f5f9;min-height:46px}
.story-next{align-self:flex-end;width:auto!important;padding:7px 20px!important;font-size:14px!important;margin:0!important}
/* Túi đồ & Đội hình 3 cột chuẩn RPG (Mực #1B1E2B + Vàng đồng #C9A24B) */
@keyframes heroBreath { 0%, 100% { transform: translateY(0) scale(1); } 50% { transform: translateY(-4px) scale(1.015); } }
.equip-modal{inset:20px 36px!important;background:rgba(27,30,43,0.97)!important;border:2px solid #C9A24B!important;color:#F6EFD9!important}
.eq-layout{flex:1;min-height:0;display:grid;grid-template-columns:278px 1.02fr 1.12fr;gap:14px}
.eq-navcol{display:flex;flex-direction:column;gap:8px;min-height:0;padding:8px;border-radius:12px;background:rgba(15,19,30,0.72);border:1.5px solid rgba(201,162,75,0.45)}
.eq-col-title{font-family:'Noto Serif',Georgia,serif;font-size:13px;font-weight:800;color:#C9A24B;text-transform:uppercase;letter-spacing:.5px;padding:2px 4px;border-bottom:1px solid rgba(201,162,75,0.3)}
.eq-party-list{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:7px}
.eq-pcard{display:grid;grid-template-columns:46px 1fr auto;align-items:center;gap:8px;padding:6px 8px;border-radius:10px;border:1.5px solid #475569;background:rgba(27,30,43,0.92);color:#F6EFD9;cursor:pointer;text-align:left;transition:border-color .15s,background .15s}
.eq-pcard:hover{border-color:#C9A24B}
.eq-pcard.active{border-color:#fde047;background:rgba(120,53,15,0.42);box-shadow:0 0 12px rgba(201,162,75,0.28)}
.eq-pcard img{width:44px;height:44px;object-fit:contain;border-radius:8px;background:rgba(15,23,42,0.85);border:1px solid rgba(201,162,75,0.35)}
.eq-pinfo{display:flex;flex-direction:column;gap:2px;min-width:0}
.eq-pname{font-size:13px;font-weight:800;color:#F6EFD9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.eq-pmeta{font-size:11px;color:#cbd5e1}
.eq-ptag{display:inline-block;font-size:10px;font-weight:800;padding:1px 6px;border-radius:6px;width:fit-content}
.eq-ptag.in{background:rgba(20,83,45,0.88);color:#86efac;border:1px solid #4ade80}
.eq-ptag.bench{background:rgba(51,65,85,0.88);color:#cbd5e1;border:1px solid #64748b}
.eq-ptoggle{font-size:11px;font-weight:800;padding:5px 7px;border-radius:7px;border:1.2px solid #C9A24B;background:#1e293b;color:#fde68a;cursor:pointer;white-space:nowrap}
.eq-ptoggle:hover{background:#C9A24B;color:#1B1E2B}
.eq-navbtn{padding:9px 8px;border-radius:10px;border:1.5px solid #C9A24B;background:#262c40;color:#F6EFD9;font-size:13px;font-weight:700;cursor:pointer}
.eq-navbtn:hover{background:#C9A24B;color:#1B1E2B}
.eq-charcol{display:flex;flex-direction:column;gap:10px;min-height:0}
.eq-stage{display:grid;grid-template-columns:86px 1fr 86px;gap:10px;align-items:center;flex:1;min-height:0}
.eq-slots-col{display:flex;flex-direction:column;gap:8px}
.eq-slot{height:74px;border-radius:10px;border:2px solid #64748b;background:rgba(15,19,30,.92);color:#e2e8f0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px;cursor:pointer}
.eq-slot:hover{border-color:#C9A24B}
.eq-slot-svg{color:#C9A24B;opacity:.7;display:flex;align-items:center;justify-content:center;line-height:0}
.eq-slot img{width:36px;height:36px;object-fit:contain}
.eq-slot-lbl{font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:76px;color:#fef3c7;font-weight:700}
.eq-slot-empty{font-size:11px;color:#94a3b8;font-weight:700}
.eq-slot.r-Hiếm{border-color:#38bdf8}
.eq-slot.r-Sửthi{border-color:#c084fc}
.eq-slot.r-Huyềnthoại{border-color:#fbbf24}
.eq-preview{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;height:100%;min-height:290px;border-radius:12px;background:radial-gradient(circle,rgba(201,162,75,0.16),rgba(15,19,30,0.95));border:1.5px solid #C9A24B;position:relative;overflow:hidden}
.eq-preview-hero{font-family:'Noto Serif',Georgia,serif;font-size:17px;font-weight:800;color:#fde68a}
.eq-preview-sub{font-size:12px;color:#cbd5e1}
.eq-preview > img{width:205px;height:205px;object-fit:contain;border-radius:16px;animation:heroBreath 3.2s ease-in-out infinite}
.eq-portrait-wrap{position:relative;width:236px;height:224px;display:flex;align-items:center;justify-content:center}
.eq-portrait-wrap > img:last-child{width:186px;height:186px;object-fit:contain;border-radius:16px;animation:heroBreath 3.2s ease-in-out infinite;position:relative;z-index:2}
.eq-layer-wing{position:absolute;left:50%;top:28px;width:138px;height:96px;transform:translateX(-50%);object-fit:contain;opacity:0.82;filter:drop-shadow(0 0 12px rgba(253,224,71,0.55));z-index:1;pointer-events:none;animation:heroBreath 3.2s ease-in-out infinite}
.eq-layer-hat{position:absolute;left:50%;top:-2px;width:44px;height:44px;transform:translateX(-50%);object-fit:contain;filter:drop-shadow(0 0 6px rgba(201,162,75,0.85));z-index:3;pointer-events:none}
.eq-layer-weapon{position:absolute;right:6px;top:64px;width:54px;height:54px;transform:rotate(-24deg);object-fit:contain;filter:drop-shadow(0 0 10px rgba(125,211,252,0.85));z-index:3;pointer-events:none;animation:heroBreath 3.2s ease-in-out infinite}
.eq-layer-armor{position:absolute;left:4px;bottom:18px;width:46px;height:46px;object-fit:contain;filter:drop-shadow(0 0 8px rgba(201,162,75,0.8));z-index:3;pointer-events:none;background:rgba(15,19,30,0.82);border-radius:9px;border:1.5px solid #C9A24B;padding:3px}
.eq-prev-note{font-size:11.5px;color:#fef3c7;text-align:center;padding:3px 10px;background:rgba(15,19,30,0.72);border-radius:8px;border:1px solid rgba(201,162,75,0.35)}
.eq-statsbox{padding:8px 12px;border-radius:10px;border:1.5px solid #C9A24B;background:rgba(15,19,30,.92);font-size:12.5px;font-weight:700;text-align:center}
.eq-power{font-size:16px;color:#fde047;margin-bottom:2px;font-family:'Noto Serif',Georgia,serif}
.eq-statline{color:#F6EFD9}
.eq-petbox{display:flex;flex-direction:column;gap:5px;padding:7px 10px;border-radius:10px;border:1.5px solid rgba(201,162,75,0.65);background:rgba(15,19,30,.88)}
.eq-pethead{font-size:12px;font-weight:800;color:#fde68a;font-family:'Noto Serif',Georgia,serif}
.eq-petgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.eq-petcard{display:flex;flex-direction:column;align-items:center;gap:2px;padding:4px 3px;border-radius:8px;border:1.5px solid #475569;background:#1B1E2B;color:#e2e8f0;cursor:pointer;font-family:inherit}
.eq-petcard:hover{border-color:#C9A24B}
.eq-petcard.active{border-color:#fde047;background:rgba(120,53,15,0.45);box-shadow:0 0 10px rgba(253,224,71,0.3)}
.eq-peticon{width:38px;height:38px;background-size:152px 38px;background-position:left center;background-repeat:no-repeat;image-rendering:pixelated}
.eq-petname{font-size:10.5px;font-weight:700;color:#F6EFD9;white-space:nowrap}
.eq-petstate{font-size:9.5px;color:#86efac;font-weight:700}
.eq-petcard:not(.active) .eq-petstate{color:#94a3b8}
.eq-pethint{font-size:10.5px;color:#cbd5e1;text-align:center}
.eq-bagcol{display:flex;flex-direction:column;gap:8px;min-height:0;padding:8px;border-radius:12px;background:rgba(15,19,30,0.58);border:1.5px solid rgba(201,162,75,0.4)}
.eq-grid{flex:1;overflow-y:auto;display:grid;grid-template-columns:repeat(6,1fr);gap:7px;align-content:start}
.eq-item{position:relative;aspect-ratio:1/1;border-radius:8px;border:2px solid #64748b;background:#1B1E2B;display:flex;align-items:center;justify-content:center;padding:4px;cursor:pointer}
.eq-item:hover{border-color:#C9A24B}
.eq-item.empty{border-color:#2d3448;background:rgba(15,19,30,.5);pointer-events:none}
.eq-item.sel{outline:2.5px solid #fde047}
.eq-item.r-Thường{border-color:#94a3b8}
.eq-item.r-Hiếm{border-color:#38bdf8}
.eq-item.r-Sửthi{border-color:#c084fc}
.eq-item.r-Huyềnthoại{border-color:#fbbf24}
.eq-item img{width:42px;height:42px;object-fit:contain}
.eq-qty{position:absolute;right:4px;bottom:2px;font-size:11px;font-weight:800;color:#fff;text-shadow:0 1px 2px #000}
.eq-detail{padding:10px 14px;border-radius:10px;border:1.5px solid #C9A24B;background:rgba(15,19,30,.96);min-height:98px;display:flex;flex-direction:column;gap:4px}
.eq-det-empty{color:#94a3b8;font-size:13px}
.eq-det-top{display:flex;justify-content:space-between;align-items:center;font-size:15px}
.eq-rar{padding:2px 8px;border-radius:8px;font-size:11px;font-weight:800;background:#334155}
.eq-det-desc{font-size:12px;color:#e2e8f0}
.eq-det-cmp{display:flex;gap:10px;font-size:12.5px;font-weight:800;flex-wrap:wrap}
.cmp-up{color:#4ade80}
.cmp-down{color:#f87171}
.eq-det-act{display:flex;gap:8px;margin-top:4px}
.eq-det-act .btn{margin:0;padding:6px 14px;font-size:13px;width:auto}
#lobbydock{position:absolute;left:50%;bottom:66px;transform:translateX(-50%);display:flex;gap:10px;padding:6px 14px;border-radius:12px;background:rgba(12,18,28,.94);border:2px solid #cfa346;box-shadow:0 6px 24px rgba(0,0,0,.65);pointer-events:auto;z-index:35}
.dockbtn{display:flex;align-items:center;gap:6px;padding:6px 12px;border-radius:8px;border:1.5px solid #64748b;background:#1e293b;color:#fef3c7;font-size:13px;font-weight:700}
.dockbtn:hover{border-color:#ffd34a;background:#293548}
.dockbtn img{width:24px;height:24px;object-fit:contain}
.bagmodal{position:absolute;inset:34px 90px;background:rgba(11,17,28,.97);border:2px solid #d97706;border-radius:14px;padding:18px 22px;display:flex;flex-direction:column;gap:12px;z-index:50;pointer-events:auto;box-shadow:0 14px 48px rgba(0,0,0,.85)}
.baghead{display:flex;justify-content:space-between;align-items:center}
.bagtabs{display:flex;gap:8px;flex-wrap:wrap}
.bagtab{padding:6px 14px;border-radius:8px;border:1.5px solid #475569;background:#1e293b;color:#e2e8f0;font-size:13px;font-weight:700}
.bagtab.active{border-color:#fbbf24;background:#78350f;color:#fef3c7}
.baggrid{flex:1;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:10px;padding-right:4px}
.bagcard{display:flex;align-items:center;gap:8px;padding:8px;border-radius:8px;background:rgba(30,41,59,.88);border:2px solid #64748b}
.bagcard.clickable{cursor:pointer;transition:transform .12s,background .12s}
.bagcard.clickable:hover{transform:translateY(-2px);background:rgba(45,60,86,.95)}
.bagcard.r-Thường{border-color:#94a3b8}
.bagcard.r-Hiếm{border-color:#38bdf8}
.bagcard.r-Sửthi{border-color:#c084fc}
.bagcard.r-Huyềnthoại{border-color:#fbbf24;box-shadow:0 0 10px rgba(251,191,36,.35)}
.bagcard img{width:42px;height:42px;object-fit:contain;flex-shrink:0}
.baginfo{min-width:0;font-size:12px;line-height:1.25}
.bagname{font-weight:700;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bagmeta{color:#cbd5e1;font-size:11px}
/* Màn hình chính 2K (Đêm trăng vách đá) & Trang Cài Đặt riêng */
#mainmenu{position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,12,24,.72) 0%,rgba(8,12,24,.18) 55%,rgba(8,12,24,.35) 100%),url('assets/ui/main_menu_moon_bg.webp') center/cover no-repeat;display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;padding:42px 58px 28px;pointer-events:auto;z-index:25}
#mm-plaque{max-width:600px;display:flex;flex-direction:column;align-items:flex-start;text-align:left;filter:drop-shadow(0 6px 18px rgba(0,0,0,.85))}
#mm-title{font-family:'Srisakdi','Charm','Noto Serif',Georgia,serif;font-size:44px;font-weight:800;letter-spacing:.8px;background:linear-gradient(180deg,#fffbe6 0%,#ffd34a 52%,#d97706 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 3px 6px rgba(0,0,0,.95));line-height:1.12}
#mm-sub{font-family:'Charm','Noto Serif',Georgia,serif;font-size:24px;font-weight:700;color:#fef3c7;text-shadow:0 2px 8px #000,0 0 14px rgba(251,191,36,.7);margin-top:4px}
#mm-btns{width:296px;display:flex;flex-direction:column;gap:9px;padding:14px;border-radius:14px;background:linear-gradient(180deg,rgba(32,20,10,.92),rgba(18,11,6,.94));border:2px solid #e6be5c;box-shadow:inset 0 0 0 1px rgba(255,228,148,.22),0 12px 32px rgba(0,0,0,.78)}
.mmbtn{width:100%;height:46px;border-radius:9px;border:2px solid #cfa346;background:linear-gradient(180deg,#4a2e16 0%,#2b1a0c 58%,#3b2410 100%);color:#fff8dc;font-family:'Noto Serif',Georgia,serif;font-size:16px;font-weight:700;letter-spacing:.4px;text-shadow:0 2px 4px #000;transition:transform .14s,border-color .14s,box-shadow .14s;display:flex;align-items:center;justify-content:center;gap:8px;box-shadow:inset 0 0 0 1px rgba(255,232,160,.18),0 4px 10px rgba(0,0,0,.55)}
.mmbtn:hover{transform:translateX(4px);border-color:#fff2a6;box-shadow:0 0 16px rgba(251,191,36,.65)}
.mmbtn.primary{background:linear-gradient(180deg,#992622 0%,#5e1310 60%,#7c1a16 100%);border-color:#ffd954}
#mm-ver{font-size:12px;color:#e2e8f0;background:rgba(10,15,26,.78);padding:4px 14px;border-radius:12px;border:1px solid rgba(251,191,36,.4)}
/* Trang Cài Đặt riêng (Settings) */
#settings{pointer-events:auto;background:radial-gradient(circle at 50% 35%,rgba(16,28,54,.82),rgba(5,9,18,.94)),url('assets/ui/main_menu_moon_bg.webp') center/cover no-repeat;z-index:35;display:flex;align-items:center;justify-content:center}
.settings-card{position:relative;width:680px;padding:22px 28px;background:linear-gradient(180deg,rgba(12,20,38,.96),rgba(7,12,24,.97));border:2px solid #e6be5c;border-radius:14px;box-shadow:0 18px 54px rgba(0,0,0,.85);display:flex;flex-direction:column;gap:14px}
.settings-head{display:flex;flex-direction:column;gap:2px;border-bottom:1px solid rgba(230,190,92,.35);padding-bottom:10px}
.settings-head h2{margin:0;font-family:'Noto Serif',Georgia,serif;font-size:24px;color:#ffd954}
.settings-sub{font-size:12px;color:#94a3b8}
.settings-notice{padding:8px 12px;border-radius:8px;background:rgba(20,83,45,.88);border:1px solid #4ade80;color:#dcfce7;font-size:13px;font-weight:700}
.set-sec{display:flex;flex-direction:column;gap:8px;padding:10px 14px;border-radius:10px;background:rgba(15,23,42,.78);border:1px solid rgba(207,163,70,.35)}
.set-title{font-size:13px;font-weight:800;color:#fbbf24;letter-spacing:.5px}
.set-row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.set-lbl{font-size:14px;color:#e2e8f0;font-weight:600}
.set-toggle{padding:6px 14px;border-radius:8px;border:1.5px solid #cfa346;background:#1e293b;color:#fef3c7;font-size:13px;font-weight:700}
.set-toggle:hover{border-color:#fde047;background:#293548}
.set-range{width:220px;accent-color:#fbbf24;cursor:pointer}
.set-pills{display:flex;gap:6px}
.set-pill{padding:5px 12px;border-radius:7px;border:1.5px solid #475569;background:#1e293b;color:#cbd5e1;font-size:13px;font-weight:700}
.set-pill.active{border-color:#fbbf24;background:#78350f;color:#fef3c7}
.set-reset-wrap{display:flex;align-items:center;gap:8px}
.set-danger{padding:6px 14px;border-radius:8px;border:1.5px solid #f87171;background:#7f1d1d;color:#fee2e2;font-size:13px;font-weight:700}
.set-confirm{display:flex;align-items:center;gap:6px;font-size:12px;color:#fca5a5}
.set-back{margin-top:4px}
/* Bảng Nhiệm Vụ */
.quest-list{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:10px}
.quest-item{padding:12px 16px;border-radius:10px;background:rgba(30,41,59,.88);border:1.5px solid #475569;display:flex;flex-direction:column;gap:4px}
.quest-item.st-done{border-color:#4ade80;background:rgba(20,83,45,.35)}
.quest-item.st-active,.quest-item.st-available{border-color:#fbbf24}
.quest-top{display:flex;justify-content:space-between;align-items:center;font-weight:700;color:#fef3c7}
.quest-desc{font-size:13px;color:#cbd5e1}
.quest-rew{font-size:12px;color:#fbbf24;font-weight:700}
#menu{background-image:linear-gradient(rgba(6,10,18,.48),rgba(6,10,18,.64)),url('assets/ui/char_select_bg.webp')!important;background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important}
#menu .headrow h1{font-size:24px;white-space:nowrap}
#menu .back-sm{white-space:nowrap}
#menu .card{background:rgba(12,18,30,.9)!important;border:2px solid #d97706!important;box-shadow:0 14px 48px rgba(0,0,0,.85)!important}
#arc-portrait{position:absolute;right:12px;bottom:14px;width:112px;height:112px;border-radius:50%;border:3px solid #e6be5c;background:radial-gradient(circle,#1e293b 0%,#090e1a 100%);box-shadow:0 0 22px rgba(251,191,36,.45),inset 0 0 14px rgba(0,0,0,.85);overflow:hidden;display:grid;place-items:center}
#arc-portrait img{width:96px;height:96px;object-fit:contain}
#arc-spirit{position:absolute;right:26px;bottom:4px;padding:3px 12px;border-radius:14px;background:linear-gradient(180deg,#7c3aed,#4c1d95);border:2px solid #f5d0fe;color:#ffffff;font-size:13px;font-weight:800;box-shadow:0 0 14px rgba(168,85,247,.75);z-index:3}
.spbtn{position:absolute;pointer-events:auto;padding:5px 10px;border-radius:16px;border:2px solid #e6be5c;background:linear-gradient(180deg,rgba(26,38,58,.96),rgba(12,18,30,.96));color:#fef3c7;font-size:11.5px;font-weight:800;box-shadow:0 4px 12px rgba(0,0,0,.7);cursor:pointer;white-space:nowrap;max-width:215px;overflow:hidden;text-overflow:ellipsis;display:flex;align-items:center;gap:5px;transition:transform .14s,opacity .14s}
.spbtn:hover:not(:disabled){transform:scale(1.06);border-color:#fff0a6;background:#3b2b14}
.spbtn:disabled{opacity:.36;filter:grayscale(70%);cursor:not-allowed}
.spbtn .sp-cost{padding:1px 6px;border-radius:8px;background:#581c87;border:1px solid #d8b4fe;color:#fae8ff;font-size:11px}
#quiz.idle-turn{height:0;padding:0;border-color:transparent;background:transparent;box-shadow:none}
#quiz.idle-turn #timerbar,#quiz.idle-turn #qrow,#quiz.idle-turn #opts,#quiz.idle-turn button[style*="position:absolute"]{display:none!important}
#turnorder{position:absolute;left:-304px;bottom:2px;padding:6px 8px;border-radius:10px;background:rgba(10,16,28,.9);border:1.5px solid #cfa346;display:flex;align-items:flex-end;gap:5px;pointer-events:none}
.to-card{width:40px;display:flex;flex-direction:column;align-items:center;gap:2px;padding:2px;border-radius:6px;background:#1e293b;border:1.5px solid #475569}
.to-card.hero{border-color:#38bdf8}
.to-card.enemy{border-color:#ef4444}
.to-card.active{border-color:#fef08a;background:#78350f;box-shadow:0 0 10px rgba(251,191,36,.65);transform:translateY(-3px)}
.to-card img{width:34px;height:34px;object-fit:contain}
.to-card span{font-size:9px;font-weight:800;color:#e2e8f0;line-height:1}
/* Giữ một định nghĩa #rightctrl sạch ở phía trên */
#spiritbadge-unused{display:none}
.itembtn{padding:6px 12px;border-radius:7px;border:1.5px solid #cfa346;background:rgba(18,26,38,.94);color:#ffe694;font-size:13px;font-weight:700;box-shadow:0 3px 10px rgba(0,0,0,.55)}
.itembtn:hover:not(:disabled){background:#2d3d4f;border-color:#ffd954}
.itembtn:disabled{opacity:.45;cursor:default}
.itembtn.armed{background:rgba(28,62,110,.95);border-color:#82b1ff;color:#e3f2fd}
@keyframes parrypulse{0%{transform:scale(1)}100%{transform:scale(1.06)}}
#timernum{font-size:22px;font-weight:700;color:#ffd34a;min-width:64px;text-align:right}
#opts{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
.opt{min-height:46px;height:auto;border:2px solid #6c7d8f;border-radius:8px;background:#22303f;color:#f4efe2;font-size:14.5px;line-height:1.2;
 display:flex;align-items:center;gap:8px;padding:5px 10px;text-align:left}
.opt:hover:not(:disabled){border-color:#ffd34a;background:#2e4157}
.opt i{font-style:normal;font-weight:800;background:#d8b24a;color:#1a1208;border-radius:5px;min-width:26px;height:26px;display:grid;place-items:center}
.opt.ok{background:#1f6b3a;border-color:#5be37d}
.opt.bad{background:#7d2424;border-color:#ff6a6a}
.opt:disabled{cursor:default}
/* overlay chung */
.overlay{position:absolute;inset:0;pointer-events:none}
.card{position:absolute;padding:18px 22px;pointer-events:auto}
h1{margin:0 0 2px;font-family:'Srisakdi','Charm','Noto Serif',Georgia,serif;font-size:36px;color:#ffd954;text-align:center;text-shadow:0 3px 0 #4a2e06,0 0 12px rgba(255,217,84,.25)}
.sub{text-align:center;color:#bcd;margin-bottom:10px;font-size:14px}
.sec{font-size:13px;font-weight:700;color:#d8b24a;text-transform:uppercase;letter-spacing:.6px;margin:8px 0 6px}
.btn{display:block;width:100%;margin:6px 0;padding:10px;font-size:17px;border-radius:8px;border:2px solid #6c7d8f;background:#22303f;color:#f4efe2}
.btn:hover{border-color:#ffd34a}
.btn.primary{background:#a32525;border-color:#ffd34a;font-weight:700;font-size:19px}
.btn.alt{font-size:15px}
/* menu: chọn tướng + cấp độ */
#menu .card{left:270px;top:14px;width:740px}
#heroes{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
.hcard{border:2px solid #556677;border-radius:8px;background:#192533;color:#f4efe2;padding:8px 6px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:3px}
.hcard:hover{border-color:#ffd34a;background:#233346}
.hcard.sel{border-color:#ffd34a;background:#2d3d28;box-shadow:0 0 12px rgba(255,211,74,.35)}
.himg{width:58px;height:64px;object-fit:contain}
.hname{font-size:14px;font-weight:800;color:#fff}
.hdesc{font-size:11px;color:#b8c7d4}
.hstat{font-size:12px;color:#ffe38a;font-weight:700}
.hskill{font-size:11px;font-weight:700;margin-top:2px}
#lvls{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.lvl{padding:8px 6px;font-size:13px;border-radius:8px;border:2px solid #6c7d8f;background:#22303f;color:#f4efe2;text-align:center}
.lvl:hover{border-color:#ffd34a}
.lvl.sel{border-color:#ffd34a;background:#3b4c2a;font-weight:700}
.lvl.full{grid-column:1 / -1;padding:7px}
/* modal tự nhập */
#custom{background:rgba(0,0,0,.6);pointer-events:auto}
#custom .card{left:330px;top:90px;width:620px}
#custom textarea{width:100%;height:240px;resize:none;background:#0f1722;color:#f4efe2;border:2px solid #6c7d8f;border-radius:8px;padding:10px;font-size:16px;font-family:Consolas,monospace}
#cerr{color:#ff9a9a;min-height:20px;font-size:14px;margin:4px 0}
.row{display:flex;gap:10px}.row .btn{margin:4px 0}
/* kết quả */
#result .card{left:260px;top:24px;width:760px;max-height:380px;overflow:hidden}
#result h1.lose{color:#ff8a8a}
#stats{display:flex;justify-content:center;gap:24px;margin:6px 0 8px;font-size:15px}
#stats b{color:#ffd34a;font-size:20px}
#wrong{max-height:118px;overflow:auto;border:1px solid #445;border-radius:6px;padding:4px 8px;font-size:15px}
#wrong .it{display:flex;gap:10px;align-items:center;padding:3px 0;border-bottom:1px dashed #334}
#wrong .it b{color:#ffe38a;min-width:130px}#wrong .it em{color:#9fe8ff;font-style:normal;min-width:120px}
#wrong .it button{background:none;border:none;font-size:16px;color:#fff}
#result .row{margin-top:8px}
/* nút Về Sơn Môn nhỏ gọn */
.back-sm{padding:5px 12px;font-size:13px;border-radius:6px;border:1px solid #cfa346;background:rgba(18,26,38,.9);color:#ffe694;font-weight:700}
.back-sm:hover{background:#342612;border-color:#ffd954}
#audiobar{position:absolute;right:16px;top:52px;z-index:45;display:flex;gap:6px;pointer-events:auto}
.audiobtn{padding:5px 10px;font-size:12px;border-radius:6px;border:1px solid #cfa346;background:rgba(18,26,38,.9);color:#ffe694;font-weight:700;transition:opacity .15s,border-color .15s}
.audiobtn:hover{background:#342612;border-color:#ffd954}
.audiobtn.off{opacity:.58;border-color:#6c7d8f;color:#aeb8c2}
#hudback{position:absolute;right:36px;top:82px;pointer-events:auto}
.headrow{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:4px}
.headrow h1{text-align:left;font-size:30px;margin:0}
/* sảnh chờ Sơn Môn — bản đồ tương tác phủ kín 1280x720 */
#lobby{pointer-events:auto;overflow:hidden;background:#95b3bd}
#lobbymap{position:absolute;inset:0;width:1280px;height:720px;object-fit:cover;display:block;pointer-events:none}
#lobbyfx{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:2}
.lcloud{position:absolute;border-radius:999px;background:radial-gradient(ellipse at center,rgba(255,253,245,.55) 0%,rgba(235,244,242,.26) 48%,rgba(235,244,242,0) 74%);filter:blur(6px);will-change:transform;animation:lcloudmove linear infinite}
@keyframes lcloudmove{0%{transform:translate3d(-380px,0,0)}100%{transform:translate3d(1660px,0,0)}}
.lleaf{position:absolute;top:-30px;width:18px;height:7px;border-radius:80% 0 80% 0;opacity:.78;will-change:transform;animation:lleaffall linear infinite}
@keyframes lleaffall{
 0%{transform:translate3d(0,0,0) rotate(0deg) scaleY(1);opacity:0}
 8%{opacity:.82}
 35%{transform:translate3d(-65px,245px,0) rotate(135deg) scaleY(.45)}
 68%{transform:translate3d(-110px,510px,0) rotate(260deg) scaleY(.95)}
 92%{opacity:.78}
 100%{transform:translate3d(-175px,760px,0) rotate(390deg) scaleY(.5);opacity:0}
}
#lobbytitle{position:absolute;left:50%;top:8px;transform:translateX(-50%);z-index:5;padding:3px 22px;border-radius:20px;background:linear-gradient(180deg,rgba(18,22,28,.86),rgba(10,13,18,.82));border:1.5px solid #e6be5c;box-shadow:0 4px 14px rgba(0,0,0,.5);font-family:'Srisakdi','Charm','Noto Serif',Georgia,serif;font-size:22px;font-weight:700;color:#ffe694;letter-spacing:.6px;white-space:nowrap;pointer-events:none;text-shadow:0 2px 4px #000}
#lobbyhero{position:absolute;left:18px;top:14px;z-index:6;display:flex;align-items:center;gap:10px;padding:6px 14px 6px 8px;border-radius:12px;background:linear-gradient(180deg,rgba(18,24,33,.92),rgba(10,14,20,.88));border:2px solid #e6be5c;box-shadow:inset 0 0 0 1px rgba(255,228,148,.22),0 6px 18px rgba(0,0,0,.55);color:#f4efe2;text-align:left;transition:transform .16s,border-color .16s,box-shadow .16s}
#lobbyhero:hover,#lobbyhero:active{transform:scale(1.04);border-color:#fff0a6;box-shadow:0 0 18px rgba(255,217,84,.45),0 6px 18px rgba(0,0,0,.6)}
.lh-frame{width:58px;height:58px;border-radius:8px;background:radial-gradient(circle at 50% 60%,rgba(255,220,128,.25),rgba(12,18,26,.9));border:1.5px solid #cfa346;display:grid;place-items:center;overflow:hidden;flex-shrink:0}
.lh-frame img{width:54px;height:54px;object-fit:contain}
.lh-info{display:flex;flex-direction:column;gap:2px}
.lh-tag{font-size:11px;color:#c9b88a;text-transform:uppercase;letter-spacing:.6px}
.lh-name{font-family:'Noto Serif',Georgia,serif;font-size:18px;font-weight:700;color:#fff2cc;line-height:1.1}
.lh-stat{font-size:12px;color:#ffd954;font-weight:700}
#lobbystat{position:absolute;right:18px;top:14px;z-index:6;display:flex;align-items:center;gap:14px;padding:10px 18px;border-radius:12px;background:linear-gradient(180deg,rgba(18,24,33,.92),rgba(10,14,20,.88));border:2px solid #e6be5c;box-shadow:inset 0 0 0 1px rgba(255,228,148,.22),0 6px 18px rgba(0,0,0,.55);pointer-events:none}
.ls-item{display:flex;flex-direction:column;align-items:center;min-width:86px}
.ls-item span{font-size:12px;color:#d6ccb4;letter-spacing:.3px}
.ls-item b{font-family:'Noto Serif',Georgia,serif;font-size:22px;line-height:1.1;color:#7dff9e;text-shadow:0 2px 4px #000}
.ls-item.revenge b{color:#ff8a66}
.ls-sep{width:1px;height:32px;background:linear-gradient(180deg,transparent,#cfa346,transparent)}
.spot{position:absolute;z-index:4;background:transparent;border:none;padding:0;outline:none;cursor:pointer;pointer-events:auto;display:flex;flex-direction:column;align-items:center;justify-content:flex-end}
.spot-glow{position:absolute;inset:8%;border-radius:50%;background:radial-gradient(ellipse at center,var(--glow,rgba(255,217,84,.55)) 0%,rgba(255,217,84,0) 70%);opacity:0;transform:scale(.92);transition:opacity .24s ease,transform .24s ease;pointer-events:none}
.spot:hover .spot-glow,.spot:focus-visible .spot-glow,.spot:active .spot-glow{opacity:1;transform:scale(1.06)}
.sign-bob{position:relative;display:flex;flex-direction:column;align-items:center;animation:signbob 3.1s ease-in-out infinite;will-change:transform}
@keyframes signbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
.sign{position:relative;padding:7px 20px;border-radius:7px;background:linear-gradient(180deg,#3d2612 0%,#1f1309 55%,#2e1b0c 100%);border:2px solid #e6be5c;box-shadow:inset 0 0 0 1px rgba(255,226,140,.35),0 6px 16px rgba(0,0,0,.7);color:#fff2cc;font-family:'Noto Serif',Georgia,serif;font-size:19px;font-weight:700;letter-spacing:.5px;white-space:nowrap;text-shadow:0 2px 4px #000;transition:transform .2s cubic-bezier(.22,1,.36,1),box-shadow .2s ease,border-color .2s ease,background .2s ease}
.sign::before,.sign::after{content:'';position:absolute;top:50%;transform:translateY(-50%);width:6px;height:6px;border-radius:50%;background:#ffd954;box-shadow:0 0 4px #000}
.sign::before{left:6px}.sign::after{right:6px}
.spot.primary .sign{background:linear-gradient(180deg,#8f1f1f 0%,#521010 58%,#731818 100%);border-color:#ffd954}
.spot-count{display:inline-block;margin-left:7px;padding:1px 7px;border-radius:10px;background:#b82525;border:1px solid #ffd954;font-family:'Segoe UI',sans-serif;font-size:12px;font-weight:800;color:#fff0b3;vertical-align:middle}
.spot:hover .sign,.spot:focus-visible .sign,.spot:active .sign{transform:scale(1.12);border-color:#fff4b8;box-shadow:0 0 22px var(--glow,rgba(255,217,84,.85)),0 0 8px #fff2a6,0 8px 20px rgba(0,0,0,.75)}
.spot:hover .sign-bob,.spot:focus-visible .sign-bob{animation-play-state:paused}
.spot-tip{margin-top:6px;padding:5px 13px;border-radius:6px;background:rgba(12,17,24,.92);border:1px solid #cfa346;color:#f5ebd0;font-size:13px;font-weight:600;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,.65);opacity:0;transform:translateY(4px);transition:opacity .2s ease,transform .2s ease;pointer-events:none}
.spot:hover .spot-tip,.spot:focus-visible .spot-tip,.spot:active .spot-tip{opacity:1;transform:translateY(0)}
#lobbymsg{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);z-index:7;padding:8px 20px;border-radius:8px;background:rgba(14,20,28,.92);border:1.5px solid #e6be5c;color:#ffe694;font-size:14px;font-weight:600;box-shadow:0 6px 18px rgba(0,0,0,.6);white-space:nowrap;pointer-events:none}
#lobbymsg:empty{display:none}
#practice{pointer-events:auto;background:linear-gradient(rgba(10,14,20,.26),rgba(10,14,20,.38)),url(images/bg_training.webp) center/cover no-repeat}
#practice .card{left:340px;top:24px;width:600px;padding:16px 22px;background:linear-gradient(180deg,rgba(16,22,30,.86),rgba(10,14,20,.84))}
#pdecks{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 8px}
.pdeck{padding:5px 11px;font-size:13px;border-radius:6px;border:1px solid #6c7d8f;background:#1d2a38;color:#e8e2d5}
.pdeck:hover{border-color:#ffd954}
.pdeck.sel{background:#3b4c2a;border-color:#ffd954;color:#fff;font-weight:700}
.topics{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 8px}
.tbtn{padding:4px 10px;font-size:12px;border-radius:14px;border:1px solid #556677;background:#192533;color:#d6ccb4}
.tbtn:hover{border-color:#ffd954;color:#fff}
.tbtn.sel{background:#5a3b14;border-color:#ffd954;color:#fff2cc;font-weight:700}
#pmeta{display:flex;justify-content:space-between;align-items:center;font-size:13px;color:#c9d3de;margin-bottom:8px}
#pmeta b{color:#ffd954}
.fc-wrap{perspective:1000px;height:218px;margin-bottom:10px}
.fc-card{position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform .46s cubic-bezier(.22,1,.36,1);cursor:pointer;pointer-events:auto}
.fc-card.flipped{transform:rotateY(180deg)}
.fc-face{position:absolute;inset:0;backface-visibility:hidden;border-radius:10px;border:2px solid #cfa346;background:linear-gradient(180deg,#1c2836,#101721);padding:16px 20px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;box-shadow:inset 0 0 24px rgba(0,0,0,.45)}
.fc-back{transform:rotateY(180deg);background:linear-gradient(180deg,#242018,#15120d);border-color:#f0cb6e}
.fc-badge{position:absolute;top:10px;right:12px;font-size:12px;padding:2px 9px;border-radius:10px;border:1px solid #667;color:#aab}
.fc-badge.ok{background:#1b5230;border-color:#5be37d;color:#a8ffbe;font-weight:700}
.fc-en{font-family:'Noto Serif',Georgia,serif;font-size:38px;font-weight:700;color:#ffe694}
.fc-ipa{font-size:17px;color:#9fe8ff}
.fc-vi{font-family:'Noto Serif',Georgia,serif;font-size:32px;font-weight:700;color:#fff2cc;text-align:center}
.fc-sub{font-size:15px;color:#9fe8ff}
.fc-stat{font-size:13px;color:#c7bba0;margin-top:2px}
.fc-hint{position:absolute;bottom:8px;font-size:12px;color:#8e9cac}
.fc-speak{margin-top:4px;padding:5px 14px;border-radius:16px;border:1px solid #cfa346;background:#253445;color:#fff2cc;font-size:14px}
.fc-speak:hover{background:#334960;border-color:#ffd954}
.pnav{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:8px}
.pmark{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.btn.okbtn{background:linear-gradient(180deg,#257a42,#18522c);border-color:#5be37d;font-weight:700}
.btn.badbtn{background:linear-gradient(180deg,#8c2a2a,#5c1919);border-color:#ff7a7a;font-weight:700}

/* =====================================================================
   UI OVERHAUL: 5 MÀN HÌNH THEO MẪU
   Bảng màu: #1B1E2B (nền mực tối 90%), #C9A24B (vàng đồng), #F6EFD9 (chữ kem)
   Font tiếng Việt dễ đọc, KHÔNG dùng monospace, nội dung >= 16px, nhãn phụ >= 13px
   ===================================================================== */

/* ---------- 1. TÚI ĐỒ [I] (Bố cục cuốn sổ mở đôi kiểu Moonlighter) ---------- */
.ml-overlay{inset:0!important;background:rgba(10,12,19,0.78)!important;border:none!important;border-radius:0!important;padding:18px 24px!important;display:flex!important;align-items:center;justify-content:center;font-family:'Segoe UI',Roboto,Arial,sans-serif;color:#F6EFD9}
.ml-book-wrap{display:flex;align-items:stretch;width:1244px;height:680px;gap:0;filter:drop-shadow(0 24px 54px rgba(0,0,0,0.85))}
.ml-book{flex:1;min-width:0;display:flex;flex-direction:column;background:linear-gradient(180deg,#232738 0%,#1B1E2B 100%);border:3px solid #C9A24B;border-radius:14px 6px 6px 14px;box-shadow:inset 0 0 0 2px rgba(201,162,75,0.28),inset 0 0 28px rgba(0,0,0,0.45);overflow:hidden}
.ml-party-bar{display:flex;flex-direction:column;gap:6px;padding:7px 12px 8px;background:rgba(16,19,29,0.96);border-bottom:2px solid #C9A24B}
.ml-party-top{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.ml-party-title{font-family:'Noto Serif',Georgia,serif;font-size:15px;font-weight:700;color:#F3D37A;white-space:nowrap}
.ml-party-list{width:100%;display:grid;grid-template-columns:1fr 1fr 1fr 1.32fr 1fr;gap:6px}
.ml-pcard{display:flex;align-items:center;gap:5px;padding:4px 6px;border-radius:8px;border:1.5px solid #48506b;background:#1B1E2B;cursor:pointer;transition:border-color .15s,background .15s;min-width:0}
.ml-pcard:hover{border-color:#C9A24B}
.ml-pcard.active{border-color:#F3D37A;background:rgba(201,162,75,0.2);box-shadow:0 0 10px rgba(201,162,75,0.35)}
.ml-pcard img{width:32px;height:32px;object-fit:contain;border-radius:6px;background:#121520;border:1px solid rgba(201,162,75,0.4);flex-shrink:0}
.ml-pinfo{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.ml-pname{font-size:12px;font-weight:700;color:#F6EFD9;white-space:nowrap;line-height:1.15;overflow:visible}
.ml-ptag{font-size:11px;font-weight:700;line-height:1.1}
.ml-ptag.in{color:#86efac}
.ml-ptag.bench{color:#b6becf}
.ml-ptoggle{padding:2px 6px;border-radius:6px;border:1px solid #C9A24B;background:#262b40;color:#F6EFD9;font-size:11.5px;font-weight:700;flex-shrink:0}
.ml-ptoggle:hover{background:#C9A24B;color:#1B1E2B}
.ml-party-actions{display:flex;gap:6px;flex-shrink:0;flex-wrap:wrap}
.ml-top-btn{padding:5px 10px;border-radius:8px;border:1.5px solid #C9A24B;background:#252b40;color:#F6EFD9;font-size:12.5px;font-weight:700;white-space:nowrap;cursor:pointer;font-family:inherit}
.ml-top-btn:hover,.ml-top-btn.active{background:#C9A24B;color:#1B1E2B}
.ml-top-btn.close{background:#6b2121;border-color:#e08c8c;color:#F6EFD9}
.ml-top-btn.close:hover{background:#922e2e}

.ml-pages{flex:1;min-height:0;display:grid;grid-template-columns:1fr 14px 1.05fr}
.ml-ribbon{position:relative;background:linear-gradient(90deg,#0f1119 0%,#262b40 50%,#0f1119 100%);border-left:1px solid rgba(201,162,75,0.28);border-right:1px solid rgba(201,162,75,0.28)}
.ml-ribbon::before{content:'';position:absolute;top:0;bottom:0;left:50%;transform:translateX(-50%);width:4px;background:linear-gradient(180deg,#C9A24B 0%,#a9342c 45%,#C9A24B 100%);box-shadow:0 0 8px rgba(201,162,75,0.55)}
.ml-page{display:flex;flex-direction:column;gap:9px;padding:12px 16px;min-height:0;min-width:0}
.ml-page-left{background:radial-gradient(circle at 20% 10%,rgba(201,162,75,0.08),transparent 55%),#1B1E2B}
.ml-page-right{background:radial-gradient(circle at 80% 10%,rgba(201,162,75,0.09),transparent 55%),#1B1E2B}
.ml-page-head{font-family:'Noto Serif',Georgia,serif;font-size:18px;font-weight:700;color:#F3D37A;border-bottom:1.5px solid rgba(201,162,75,0.45);padding-bottom:5px}

.ml-tabs{display:flex;gap:5px;flex-wrap:wrap}
.ml-tab{padding:5px 10px;border-radius:8px;border:1.5px solid #48506b;background:#141724;color:#C9C2B0;font-size:13.5px;font-weight:700}
.ml-tab:hover{border-color:#C9A24B;color:#F6EFD9}
.ml-tab.active{border-color:#F3D37A;background:rgba(201,162,75,0.26);color:#F6EFD9}

.ml-grid{flex:1;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(5,1fr);gap:8px;align-content:start;padding:4px 2px}
.ml-item{position:relative;aspect-ratio:1/1;border-radius:9px;border:2px solid #48506b;background:#131622;display:flex;align-items:center;justify-content:center;padding:5px;cursor:pointer}
.ml-item:hover{border-color:#C9A24B;background:#1e2336}
.ml-item.empty{border-color:#2a2f44;background:rgba(16,19,30,0.48);pointer-events:none}
.ml-item.sel{outline:3px solid #F3D37A;outline-offset:1px}
.ml-item.r-Thường{border-color:#94a3b8}
.ml-item.r-Hiếm{border-color:#38bdf8}
.ml-item.r-Sửthi{border-color:#c084fc}
.ml-item.r-Huyềnthoại{border-color:#F3D37A;box-shadow:0 0 10px rgba(243,211,122,0.35)}
.ml-item img{width:48px;height:48px;object-fit:contain}
.ml-qty{position:absolute;right:5px;bottom:2px;font-size:13px;font-weight:800;color:#F6EFD9;text-shadow:0 1px 3px #000}

.ml-detail{min-height:112px;padding:10px 13px;border-radius:10px;border:1.8px solid #C9A24B;background:#131622;display:flex;flex-direction:column;gap:5px}
.ml-det-empty{font-size:15px;color:#C9C2B0;line-height:1.4}
.ml-det-top{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:16px;color:#F3D37A}
.ml-rar{padding:2px 9px;border-radius:7px;font-size:13px;font-weight:700;background:#2a3048;color:#F6EFD9;border:1px solid #C9A24B}
.ml-det-desc{font-size:15px;color:#F6EFD9;line-height:1.35}
.ml-det-act{display:flex;gap:8px;margin-top:2px}
.ml-det-act .btn{margin:0;width:auto;padding:6px 16px;font-size:15px;border-radius:8px;border:1.5px solid #C9A24B}

.ml-stage{flex:1;min-height:0;display:grid;grid-template-columns:88px 1fr 88px;gap:10px;align-items:center}
.ml-slots-col{display:flex;flex-direction:column;gap:8px}
.ml-slot{height:76px;border-radius:9px;border:2px solid #48506b;background:#131622;color:#F6EFD9;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:3px;cursor:pointer}
.ml-slot:hover{border-color:#C9A24B}
.ml-slot.sel{outline:2.5px solid #F3D37A}
.ml-slot.r-Hiếm{border-color:#38bdf8}
.ml-slot.r-Sửthi{border-color:#c084fc}
.ml-slot.r-Huyềnthoại{border-color:#F3D37A}
.ml-slot img{width:36px;height:36px;object-fit:contain}
.ml-slot-icon{width:30px;height:30px;opacity:0.62;object-fit:contain}
.ml-slot-lbl{font-size:13px;font-weight:700;color:#F6EFD9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:80px}
.ml-slot-empty{font-size:13px;color:#b8c0d4;font-weight:600}

.ml-preview{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;border-radius:12px;border:1.8px solid #C9A24B;background:radial-gradient(circle,rgba(201,162,75,0.18),rgba(18,21,32,0.96));padding:8px}
.ml-hero-name{font-family:'Noto Serif',Georgia,serif;font-size:17px;font-weight:700;color:#F3D37A}
.ml-portrait-wrap{position:relative;width:220px;height:212px;display:flex;align-items:center;justify-content:center}
.ml-hero-img{width:178px;height:178px;object-fit:contain;animation:heroBreath 3.2s ease-in-out infinite;position:relative;z-index:2}
.ml-hero-gear{font-size:13px;color:#F6EFD9;background:rgba(16,19,29,0.82);border:1px solid rgba(201,162,75,0.45);border-radius:8px;padding:3px 10px;text-align:center}

.ml-petbox{padding:8px 10px;border-radius:10px;border:1.5px solid #C9A24B;background:#131622;display:flex;flex-direction:column;gap:6px}
.ml-pethead{font-family:'Noto Serif',Georgia,serif;font-size:14px;font-weight:700;color:#F3D37A}
.ml-petgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.ml-petcard{display:flex;flex-direction:column;align-items:center;gap:2px;padding:5px 3px;border-radius:8px;border:1.5px solid #48506b;background:#1B1E2B;color:#F6EFD9;cursor:pointer}
.ml-petcard:hover{border-color:#C9A24B}
.ml-petcard.active{border-color:#F3D37A;background:rgba(201,162,75,0.22);box-shadow:0 0 10px rgba(243,211,122,0.32)}
.ml-peticon{width:40px;height:40px;background-size:160px 40px;background-position:left center;background-repeat:no-repeat;image-rendering:pixelated}
.ml-petname{font-size:13px;font-weight:700;color:#F6EFD9;white-space:nowrap}
.ml-petstate{font-size:13px;font-weight:700;color:#86efac}
.ml-petcard:not(.active) .ml-petstate{color:#b6becf}
.ml-pethint{font-size:13px;color:#C9C2B0;text-align:center}

.ml-bookmark{width:194px;align-self:center;margin-left:-3px;padding:18px 14px;border-radius:0 14px 14px 0;border:3px solid #C9A24B;border-left:2px dashed #C9A24B;background:linear-gradient(180deg,#262b40 0%,#141826 100%);display:flex;flex-direction:column;gap:12px;box-shadow:10px 10px 28px rgba(0,0,0,0.55)}
.ml-bm-top{text-align:center;border-bottom:1.5px solid rgba(201,162,75,0.55);padding-bottom:10px}
.ml-bm-lbl{font-family:'Noto Serif',Georgia,serif;font-size:13px;font-weight:700;color:#C9C2B0;letter-spacing:.6px}
.ml-bm-power{font-family:'Noto Serif',Georgia,serif;font-size:21px;font-weight:800;color:#F3D37A;margin-top:2px}
.ml-bm-stat{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:7px 9px;border-radius:8px;background:rgba(16,19,29,0.85);border:1px solid rgba(201,162,75,0.38)}
.ml-bm-slabel{font-size:14px;font-weight:700;color:#C9C2B0}
.ml-bm-sval-wrap{display:flex;flex-direction:column;align-items:flex-end;line-height:1.15}
.ml-bm-sval{font-size:16px;font-weight:800;color:#F6EFD9}
.ml-bm-diff{font-size:13.5px;font-weight:800}
.ml-bm-diff.up{color:#4ade80}
.ml-bm-diff.down{color:#f87171}
.ml-bm-note{font-size:13px;color:#C9C2B0;text-align:center;line-height:1.35;margin-top:2px}

/* ---------- 2. CÂY KỸ NĂNG [K] (Bố cục tối cổ kính kiểu Blasphemous) ---------- */
.blasp-modal{inset:24px 44px!important;background:linear-gradient(180deg,#181b28 0%,#1B1E2B 52%,#141724 100%)!important;border:2.5px solid #C9A24B!important;border-radius:10px!important;padding:18px 24px!important;color:#F6EFD9!important;font-family:'Segoe UI',Roboto,Arial,sans-serif;box-shadow:inset 0 0 0 1px rgba(243,211,122,0.32),0 22px 60px rgba(0,0,0,0.88)!important}
.blasp-head{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;border-bottom:2px solid #C9A24B;padding-bottom:8px}
.blasp-title{margin:0;font-family:'Noto Serif',Georgia,serif;font-size:17px;font-weight:800;color:#F3D37A;letter-spacing:.4px}
.blasp-head-right{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.blasp-close{padding:6px 14px;border-radius:8px;border:1.5px solid #C9A24B;background:#262b40;color:#F6EFD9;font-size:14px;font-weight:700}
.blasp-close:hover{background:#C9A24B;color:#1B1E2B}
.sk-points{font-size:13px!important;padding:4px 9px!important;white-space:nowrap;background:#2a2216!important;border:1.8px solid #C9A24B!important;color:#F3D37A!important}

.blasp-herotabs{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;padding:4px 0}
.blasp-htab{display:flex;align-items:center;justify-content:center;gap:8px;padding:7px 10px;border-radius:8px;border:1.5px solid #48506b;background:#141724;color:#C9C2B0;font-family:'Noto Serif',Georgia,serif;font-size:14.5px;font-weight:700}
.blasp-htab:hover{border-color:#C9A24B;color:#F6EFD9}
.blasp-htab.active{border-color:#F3D37A;background:linear-gradient(180deg,rgba(201,162,75,0.28),rgba(27,30,43,0.95));color:#F6EFD9;box-shadow:0 0 12px rgba(201,162,75,0.35)}
.blasp-htab img{width:32px;height:32px;object-fit:contain;border-radius:6px;background:#1B1E2B}

.blasp-grid{flex:1;min-height:0;display:grid;grid-template-columns:0.95fr 1.15fr;gap:20px;margin-top:4px}
.blasp-tree-pane{display:flex;flex-direction:column;gap:8px;padding:12px 14px;border-radius:10px;border:1.5px solid rgba(201,162,75,0.55);background:radial-gradient(circle at 50% 25%,rgba(201,162,75,0.09),rgba(16,19,29,0.94));min-height:0}
.blasp-school-head{text-align:center;border-bottom:1px solid rgba(201,162,75,0.38);padding-bottom:6px}
.blasp-school-name{font-family:'Noto Serif',Georgia,serif;font-size:18px;font-weight:700;color:#F3D37A}
.blasp-school-lv{font-size:13.5px;color:#C9C2B0;font-weight:600}

.blasp-board{position:relative;flex:1;min-height:380px}
.blasp-lines{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.blasp-node{position:absolute;transform:translate(-50%,-50%);background:transparent;border:none;display:flex;flex-direction:column;align-items:center;gap:5px;padding:4px;cursor:pointer;color:#F6EFD9}
.blasp-diamond{position:relative;width:62px;height:62px;transform:rotate(45deg);border:2.5px solid #596380;background:#131622;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(0,0,0,0.65);transition:transform .15s,border-color .15s,box-shadow .15s}
.blasp-diamond img{width:40px;height:40px;transform:rotate(-45deg);object-fit:contain}
.blasp-lock{position:absolute;right:-4px;bottom:-4px;transform:rotate(-45deg);font-size:14px;background:#1B1E2B;border-radius:50%;padding:1px 3px}
.blasp-node.unlocked .blasp-diamond{border-color:#C9A24B;background:#26231a}
.blasp-node.can-up .blasp-diamond{border-color:#F3D37A;box-shadow:0 0 18px rgba(243,211,122,0.5)}
.blasp-node.selected .blasp-diamond{border-color:#fff2a6;box-shadow:0 0 22px rgba(255,242,166,0.72);transform:rotate(45deg) scale(1.08)}
.blasp-node.locked .blasp-diamond{opacity:0.65}
.blasp-node-lbl{margin-top:8px;font-size:13.5px;font-weight:700;color:#F6EFD9;text-align:center;max-width:136px;line-height:1.2;text-shadow:0 2px 4px #000}
.blasp-node-lv{font-size:13px;font-weight:800;color:#F3D37A}

.blasp-detail-pane{display:flex;flex-direction:column;gap:12px;min-height:0}
.blasp-art-stage{position:relative;flex:1;min-height:180px;border-radius:10px;border:1.8px solid #C9A24B;background:radial-gradient(circle at 65% 45%,rgba(201,162,75,0.22),rgba(16,19,29,0.96));display:flex;align-items:center;gap:20px;padding:18px 24px;overflow:hidden}
.blasp-art-hero{position:absolute;right:14px;bottom:-10px;height:215px;opacity:0.32;object-fit:contain;pointer-events:none;filter:drop-shadow(0 0 18px rgba(201,162,75,0.4))}
.blasp-emblem{width:92px;height:92px;transform:rotate(45deg);border:3px solid #F3D37A;background:#1B1E2B;display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 0 24px rgba(201,162,75,0.45);position:relative;z-index:2;margin:0 10px}
.blasp-emblem img{width:62px;height:62px;transform:rotate(-45deg);object-fit:contain}
.blasp-art-meta{position:relative;z-index:2;display:flex;flex-direction:column;gap:5px}
.blasp-sel-name{font-family:'Noto Serif',Georgia,serif;font-size:24px;font-weight:800;color:#F3D37A;text-shadow:0 2px 8px #000}
.blasp-sel-tier{font-size:15px;color:#F6EFD9;font-weight:600}

.blasp-desc-box{display:flex;gap:14px;padding:16px 20px;border-radius:10px;border:2px solid #C9A24B;background:#131622;box-shadow:inset 0 0 0 1px rgba(201,162,75,0.25)}
.blasp-desc-content{flex:1;display:flex;flex-direction:column;gap:8px}
.blasp-desc-rule{width:3px;border-radius:2px;background:linear-gradient(180deg,transparent,#C9A24B,transparent)}
.blasp-eff{font-size:17px;font-weight:700;color:#F6EFD9;line-height:1.45}
.blasp-lore{font-size:16px;font-style:italic;color:#C9C2B0;line-height:1.5}
.blasp-cond{font-size:14.5px;font-weight:700}
.blasp-cond.ok{color:#86efac}
.blasp-cond.ready{color:#F3D37A}
.blasp-cond.warn{color:#fca5a5}

.blasp-up-btn{width:100%;padding:12px 18px;border-radius:10px;border:2px solid #64748b;background:#262b40;color:#C9C2B0;font-family:'Noto Serif',Georgia,serif;font-size:17px;font-weight:800;letter-spacing:.3px}
.blasp-up-btn.ready{border-color:#F3D37A;background:linear-gradient(180deg,#8c5e16,#5c3a0a);color:#F6EFD9;box-shadow:0 0 16px rgba(201,162,75,0.45)}
.blasp-up-btn.ready:hover{background:linear-gradient(180deg,#C9A24B,#8c5e16);color:#1B1E2B}
.blasp-up-btn:disabled{cursor:not-allowed;opacity:0.78}
.blasp-notice{font-size:14.5px;color:#F3D37A;text-align:center;min-height:22px;font-weight:600}

/* ---------- 3. SỔ QUÁI & SỔ TỪ VỰNG (Bố cục Bách Khoa kiểu Wargroove Codex) ---------- */
.codex-modal{inset:24px 36px!important;background:#1B1E2B!important;border:2.5px solid #C9A24B!important;border-radius:12px!important;padding:14px 18px!important;color:#F6EFD9!important;font-family:'Segoe UI',Roboto,Arial,sans-serif;box-shadow:inset 0 0 0 1px rgba(243,211,122,0.28),0 22px 58px rgba(0,0,0,0.88)!important}
.cx-topbar{display:flex;align-items:center;gap:12px;border-bottom:2px solid #C9A24B;padding-bottom:10px}
.cx-brand{font-family:'Noto Serif',Georgia,serif;font-size:18px;font-weight:800;color:#F3D37A;white-space:nowrap}
.cx-tabs{flex:1;display:flex;gap:6px;flex-wrap:wrap}
.cx-tab{padding:6px 12px;border-radius:8px 8px 0 0;border:1.5px solid #48506b;border-bottom:none;background:#141724;color:#C9C2B0;font-size:13.5px;font-weight:700}
.cx-tab:hover{border-color:#C9A24B;color:#F6EFD9}
.cx-tab.active{border-color:#F3D37A;background:#C9A24B;color:#1B1E2B}
.cx-close{padding:6px 13px;border-radius:8px;border:1.5px solid #C9A24B;background:#262b40;color:#F6EFD9;font-size:14px;font-weight:700;white-space:nowrap}
.cx-close:hover{background:#C9A24B;color:#1B1E2B}

.cx-body{flex:1;min-height:0;display:grid;grid-template-columns:272px 1fr 336px;gap:14px;margin-top:4px}
.cx-list-col{display:flex;flex-direction:column;gap:8px;min-height:0;padding:8px;border-radius:10px;border:1.5px solid rgba(201,162,75,0.55);background:#131622}
.cx-vctrl{display:flex;flex-direction:column;gap:6px}
.cx-input,.cx-select{width:100%;padding:7px 10px;border-radius:7px;border:1.5px solid #C9A24B;background:#1B1E2B;color:#F6EFD9;font-family:'Segoe UI',Roboto,Arial,sans-serif;font-size:14.5px;font-weight:600}
.cx-vlist{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:5px;padding-right:3px}
.cx-vrow{display:flex;align-items:center;gap:9px;padding:6px 8px;border-radius:8px;border:1.5px solid transparent;background:#1B1E2B;color:#F6EFD9;text-align:left;cursor:pointer}
.cx-vrow:hover{border-color:#C9A24B}
.cx-vrow.active{border-color:#F3D37A;background:rgba(201,162,75,0.24)}
.cx-vrow img{width:38px;height:38px;object-fit:contain;border-radius:6px;background:#10131e;flex-shrink:0}
.cx-wicon{width:32px;text-align:center;font-size:18px;flex-shrink:0}
.cx-vrow-txt{min-width:0;flex:1}
.cx-vrow-name{font-size:15px;font-weight:700;color:#F6EFD9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cx-vrow-sub{font-size:13px;color:#C9C2B0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

.cx-mid-col{display:flex;flex-direction:column;gap:12px;padding:16px 20px;border-radius:10px;border:1.8px solid #C9A24B;background:linear-gradient(180deg,#212536,#161926);min-height:0;overflow-y:auto}
.cx-entry-title{font-family:'Noto Serif',Georgia,serif;font-size:25px;font-weight:800;color:#F3D37A;border-bottom:2px solid rgba(201,162,75,0.5);padding-bottom:6px}
.cx-entry-tags{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.cx-badge{padding:3px 10px;border-radius:7px;font-size:13.5px;font-weight:700;border:1px solid #C9A24B;background:#1B1E2B;color:#F6EFD9}
.cx-badge.boss{background:#6b2121;border-color:#F3D37A;color:#F3D37A}
.cx-badge.elem{color:#7dd3fc}
.cx-entry-desc{font-size:16.5px;line-height:1.6;color:#F6EFD9}
.cx-word-vi{font-size:20px;font-weight:700;color:#F6EFD9;padding:10px 14px;border-radius:9px;background:#131622;border:1.5px solid rgba(201,162,75,0.45)}
.cx-speak-btn{padding:5px 12px;border-radius:8px;border:1.5px solid #C9A24B;background:#262b40;color:#F3D37A;font-size:14px;font-weight:700}
.cx-speak-btn:hover{background:#C9A24B;color:#1B1E2B}
.cx-stat-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.cx-stat-cell{padding:8px 12px;border-radius:8px;border:1px solid rgba(201,162,75,0.4);background:#131622;font-size:15px;font-weight:700;color:#F6EFD9}
.cx-act-row{display:flex;gap:10px;flex-wrap:wrap}
.cx-fight-btn{margin:0!important;width:auto!important;padding:9px 20px!important;font-size:16px!important}
.cx-add-form{display:flex;gap:8px;margin-top:auto;padding-top:8px;border-top:1px solid rgba(201,162,75,0.35)}
.cx-save-btn{margin:0!important;width:auto!important;padding:8px 16px!important;font-size:15px!important;white-space:nowrap}
.cx-nav-row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:auto;padding-top:10px;border-top:1px solid rgba(201,162,75,0.35)}
.cx-nav-btn{padding:7px 14px;border-radius:8px;border:1.5px solid #C9A24B;background:#262b40;color:#F6EFD9;font-size:14.5px;font-weight:700}
.cx-nav-btn:hover{background:#C9A24B;color:#1B1E2B}
.cx-nav-btn.danger{background:#6b2121;border-color:#e08c8c}
.cx-nav-count{font-size:14.5px;font-weight:700;color:#F3D37A}

.cx-right-col{display:flex;flex-direction:column;gap:12px;min-height:0}
.cx-stage{position:relative;flex:1;min-height:260px;border-radius:10px;border:2px solid #C9A24B;background-size:cover;background-position:center;display:flex;align-items:flex-end;justify-content:center;padding-bottom:26px;overflow:hidden}
.cx-stage-ground{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);width:190px;height:36px;border-radius:50%;background:radial-gradient(ellipse,rgba(0,0,0,0.62),transparent 72%)}
.cx-stage-sprite{position:relative;z-index:2;max-width:210px;max-height:210px;object-fit:contain;filter:drop-shadow(0 8px 18px rgba(0,0,0,0.75));animation:heroBreath 3.2s ease-in-out infinite}
.cx-stage-sprite.boss{max-width:240px;max-height:240px}
.cx-stage-sprite.silhouette{filter:brightness(0) opacity(0.68) drop-shadow(0 8px 18px rgba(0,0,0,0.85))}
.cx-sil-mark{position:absolute;z-index:3;top:50%;left:50%;transform:translate(-50%,-55%);font-family:'Noto Serif',Georgia,serif;font-size:56px;font-weight:800;color:#F3D37A;text-shadow:0 3px 12px #000}
.cx-stage-cap{position:absolute;top:10px;left:12px;padding:3px 11px;border-radius:7px;background:rgba(27,30,43,0.92);border:1.2px solid #C9A24B;font-size:13.5px;font-weight:700;color:#F3D37A}
.cx-vocab-stage{flex-direction:column;align-items:center;justify-content:center;padding:20px;text-align:center}
.cx-vglyph{font-family:'Noto Serif',Georgia,serif;font-size:34px;font-weight:800;color:#F3D37A;text-shadow:0 4px 16px #000;word-break:break-word}
.cx-vglyph-sub{font-size:18px;color:#F6EFD9;margin-top:8px;font-weight:600}

.cx-elem-box{padding:11px 12px;border-radius:10px;border:1.8px solid #C9A24B;background:#131622;display:flex;flex-direction:column;gap:8px}
.cx-elem-title{font-family:'Noto Serif',Georgia,serif;font-size:13px;font-weight:800;color:#F3D37A;text-align:center;letter-spacing:.4px}
.cx-elem-ring{display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:wrap}
.cx-el-chip{padding:3px 7px;border-radius:7px;border:1.5px solid #48506b;background:#1B1E2B;color:#C9C2B0;font-size:13px;font-weight:700}
.cx-el-chip.self{border-color:#F3D37A;background:rgba(201,162,75,0.28);color:#F6EFD9}
.cx-el-chip.strong{border-color:#4ade80;color:#86efac}
.cx-el-chip.weak{border-color:#f87171;color:#fca5a5}
.cx-el-arrow{font-size:14px;color:#C9A24B;font-weight:800}
.cx-elem-note{font-size:13.5px;color:#F6EFD9;text-align:center;line-height:1.4}

/* ---------- 4. BẢN ĐỒ [M] (Khung gỗ đồng kiểu Stardew Valley) ---------- */
.wm-overlay{position:fixed;inset:0;z-index:9999;background:rgba(10,12,19,0.82);display:flex;align-items:center;justify-content:center;font-family:'Segoe UI',Roboto,Arial,sans-serif;pointer-events:auto;padding:20px 24px 56px}
.wm-frame{position:relative;width:min(1188px,95vw);height:min(610px,82vh);padding:12px;border-radius:14px;background:linear-gradient(180deg,#5b3d1e 0%,#3a2511 55%,#4a3016 100%);border:3.5px solid #C9A24B;box-shadow:inset 0 0 0 2px #8e6c2b,inset 0 0 18px rgba(0,0,0,0.65),0 26px 70px rgba(0,0,0,0.82);display:flex;flex-direction:column}
.wm-rivet{position:absolute;width:11px;height:11px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff2a6,#C9A24B 60%,#5c3d10);border:1px solid #2b1a07;z-index:6}
.wm-rivet.tl{top:6px;left:6px}.wm-rivet.tr{top:6px;right:6px}.wm-rivet.bl{bottom:6px;left:6px}.wm-rivet.br{bottom:6px;right:6px}
.wm-inner{flex:1;min-height:0;display:grid;grid-template-columns:1fr 332px;border-radius:8px;overflow:hidden;border:2px solid #2b1a07;background:#1B1E2B}
.wm-map-pane{position:relative;background:linear-gradient(180deg,rgba(16,18,28,0.12),rgba(16,18,28,0.22)),url('assets/ui/world_map_scroll.webp') center/cover no-repeat;overflow:hidden}
.wm-header{position:absolute;top:12px;left:14px;right:14px;display:flex;align-items:center;justify-content:space-between;z-index:3;pointer-events:none}
.wm-title-pill{background:rgba(27,30,43,0.94);border:2px solid #C9A24B;border-radius:8px;padding:6px 14px;color:#F3D37A;font-family:'Noto Serif',Georgia,serif;font-size:16px;font-weight:800;box-shadow:0 6px 18px rgba(0,0,0,0.55)}
.wm-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}

.wm-node{position:absolute;transform:translate(-50%,-34%);display:flex;flex-direction:column;align-items:center;gap:4px;background:transparent;border:none;padding:0;cursor:pointer;z-index:2;font-family:inherit}
.wm-node.locked{cursor:not-allowed}
.wm-pin{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font-size:22px;background:rgba(27,30,43,0.94);border:3px solid var(--zone-color,#C9A24B);box-shadow:0 6px 16px rgba(0,0,0,0.7),0 0 0 2px rgba(27,30,43,0.85);transition:transform .16s,box-shadow .16s}
.wm-node.current .wm-pin{border-color:#F3D37A;box-shadow:0 0 22px rgba(243,211,122,0.88),0 6px 16px rgba(0,0,0,0.75);transform:scale(1.1)}
.wm-node:not(.locked):hover .wm-pin{transform:scale(1.12)}
.wm-pin-tag{padding:4px 9px;border-radius:7px;background:rgba(27,30,43,0.95);border:1.8px solid #C9A24B;box-shadow:0 6px 14px rgba(0,0,0,0.68);text-align:center;white-space:nowrap}
.wm-node.current .wm-pin-tag{border-color:#F3D37A;background:rgba(48,36,16,0.96)}
.wm-tag-name{font-family:'Noto Serif',Georgia,serif;font-size:13.5px;font-weight:800;color:#F6EFD9;line-height:1.15}
.wm-tag-meta{font-size:13px;font-weight:600;color:#F3D37A;line-height:1.2}
.wm-node.locked .wm-tag-meta{color:#C9C2B0;white-space:normal;max-width:130px}

.wm-hanging-sign{position:absolute;left:34%;bottom:-44px;transform:translateX(-50%);min-width:340px;max-width:520px;padding:7px 22px;border-radius:4px 4px 12px 12px;background:linear-gradient(180deg,#2a2217 0%,#1B1E2B 100%);border:2.5px solid #C9A24B;box-shadow:0 12px 26px rgba(0,0,0,0.78);text-align:center;z-index:7}
.wm-sign-name{font-family:'Noto Serif',Georgia,serif;font-size:16px;font-weight:800;color:#F3D37A}
.wm-sign-name span{color:#7dd3fc;font-size:14px}
.wm-sign-sub{font-size:13.5px;color:#F6EFD9;margin-top:1px}

.wm-side-pane{display:flex;flex-direction:column;gap:8px;padding:12px 14px;background:rgba(20,23,34,0.98);border-left:2.5px solid #C9A24B;overflow-y:auto}
.wm-side-head{display:flex;align-items:center;justify-content:space-between;gap:8px;border-bottom:1.5px solid rgba(201,162,75,0.45);padding-bottom:8px}
.wm-side-title{font-family:'Noto Serif',Georgia,serif;font-size:17px;font-weight:800;color:#F3D37A}
.wm-close-btn{padding:5px 11px;border-radius:7px;border:1.5px solid #e08c8c;background:#6b2121;color:#F6EFD9;font-size:13.5px;font-weight:700;cursor:pointer;white-space:nowrap}
.wm-close-btn:hover{background:#922e2e}
.wm-legend{display:flex;flex-wrap:wrap;gap:5px;padding:6px 8px;border-radius:8px;background:#131622;border:1px solid rgba(201,162,75,0.38);font-size:13px;color:#F6EFD9}
.wm-sub-card{padding:9px 10px;border-radius:9px;border:1.5px solid #48506b;background:#1B1E2B;display:flex;flex-direction:column;gap:4px}
.wm-sub-card.visited{border-color:#C9A24B}
.wm-sub-top{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:14.5px;color:#F3D37A}
.wm-sub-badge{font-size:13px;font-weight:700;padding:1px 7px;border-radius:6px;white-space:nowrap;color:#F6EFD9}
.wm-sub-badge.safe{background:#18522e}
.wm-sub-badge.danger{background:#7b2222}
.wm-sub-desc{font-size:13.5px;line-height:1.4;color:#C9C2B0}
.wm-tp-btn{margin-top:4px;min-height:32px;padding:4px 10px;border-radius:7px;border:1.5px solid #C9A24B;background:#262b40;color:#F3D37A;font-size:13.5px;font-weight:700;cursor:pointer;font-family:inherit}
.wm-tp-btn:hover{background:#C9A24B;color:#1B1E2B}

/* ---------- 5. KHUNG THOẠI NPC (Bố cục gọn góc cổ kiểu Celeste) ---------- */
.celeste-overlay{position:fixed;inset:0;z-index:10050;background:rgba(8,10,16,0.34);display:flex;align-items:flex-end;justify-content:center;padding:0 24px 32px;pointer-events:auto;font-family:'Segoe UI',Roboto,Arial,sans-serif}
.celeste-box{position:relative;width:min(940px,92vw);min-height:164px;background:rgba(27,30,43,0.95);border:2.5px solid #C9A24B;border-radius:10px;box-shadow:inset 0 0 0 1px rgba(243,211,122,0.28),0 18px 48px rgba(0,0,0,0.78);padding:18px 24px 14px;cursor:pointer}
.celeste-orn-top{position:absolute;top:-9px;left:50%;transform:translateX(-50%);width:64px;height:14px;border-radius:6px;background:linear-gradient(180deg,#F3D37A,#8c6721);border:2px solid #1B1E2B;box-shadow:0 2px 6px rgba(0,0,0,0.65)}
.celeste-corner{position:absolute;width:16px;height:16px;border:3px solid #F3D37A;pointer-events:none}
.celeste-corner.tl{top:-4px;left:-4px;border-right:none;border-bottom:none;border-radius:4px 0 0 0}
.celeste-corner.tr{top:-4px;right:-4px;border-left:none;border-bottom:none;border-radius:0 4px 0 0}
.celeste-corner.bl{bottom:-4px;left:-4px;border-right:none;border-top:none;border-radius:0 0 0 4px}
.celeste-corner.br{bottom:-4px;right:-4px;border-left:none;border-top:none;border-radius:0 0 4px 0}

.celeste-inner{display:flex;align-items:center;gap:20px}
.celeste-portrait-host{flex-shrink:0}
.celeste-portrait{width:108px;height:108px;border-radius:10px;border:2.5px solid #C9A24B;background:radial-gradient(circle at 50% 40%,#2a314a,#121520);display:flex;align-items:center;justify-content:center;overflow:hidden;box-shadow:0 6px 18px rgba(0,0,0,0.65);font-size:36px;font-weight:800;color:#F3D37A}
.celeste-portrait img.pixel{width:96px;height:96px;object-fit:contain;image-rendering:pixelated}
.celeste-portrait img.hd{width:100px;height:100px;object-fit:contain}
.celeste-portrait-sheet{width:96px;height:96px;background-repeat:no-repeat;image-rendering:pixelated}

.celeste-content{flex:1;min-width:0;display:flex;flex-direction:column;gap:8px}
.celeste-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
.celeste-speaker{font-family:'Noto Serif',Georgia,serif;font-size:19px;font-weight:800;color:#F3D37A}
.celeste-skip{padding:4px 11px;border-radius:7px;border:1.5px solid #C9A24B;background:#262b40;color:#F6EFD9;font-size:13.5px;font-weight:700;cursor:pointer;font-family:inherit}
.celeste-skip:hover{background:#C9A24B;color:#1B1E2B}
.celeste-text{font-size:18px;line-height:1.58;color:#F6EFD9;font-weight:600;min-height:54px}
.dlg-kw-en{color:#6ee7b7;font-weight:800;border-bottom:1.5px solid rgba(110,231,183,0.6)}
.dlg-kw-place{color:#7dd3fc;font-weight:800}
.dlg-kw-item{color:#fde047;font-weight:800}
.dlg-kw-key{display:inline-block;padding:0 6px;border-radius:5px;background:#131622;border:1px solid #C9A24B;color:#F3D37A;font-size:15px;font-weight:800;line-height:1.3}

.celeste-foot{display:flex;align-items:center;justify-content:flex-end;gap:10px}
.celeste-hint{font-size:13.5px;color:#C9C2B0;font-weight:600}
@keyframes celesteArrowBob{0%,100%{transform:translateY(0)}50%{transform:translateY(4px)}}
.celeste-arrow{font-size:16px;color:#F3D37A;animation:celesteArrowBob 1.1s ease-in-out infinite}

/* ---------- 6. ĐỢT 1: QUIZ AUDIO 0.7x, MIC DIFF & BẢNG CEFR HỌC VIỆN ---------- */
.quiz-audio-btns{display:flex;align-items:center;gap:4px;flex-shrink:0}
.quiz-audio-btns.hidden{display:none}
.quiz-spk-btn{padding:3px 7px;border-radius:7px;border:1.5px solid #C9A24B;background:rgba(27,30,43,0.92);color:#F3D37A;font:700 12px 'Segoe UI',Arial,sans-serif;cursor:pointer;white-space:nowrap;line-height:1.2;pointer-events:auto}
.quiz-spk-btn:hover{background:#C9A24B;color:#1B1E2B}
.fc-spk-row{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap}

.acad-tabs{display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap}
.acad-tab{padding:7px 14px;border-radius:8px;border:1.5px solid #547b98;background:rgba(19,32,48,0.88);color:#c8e3f6;font:700 14px 'Noto Serif',Georgia,serif;cursor:pointer}
.acad-tab.active{border-color:#F3D37A;background:linear-gradient(180deg,#523e18,#2c210e);color:#F3D37A;box-shadow:0 0 12px rgba(243,211,122,0.28)}

.cefr-wrap{display:flex;flex-direction:column;gap:12px}
.cefr-hero-row{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
.cefr-stat-card{padding:10px 12px;border-radius:9px;border:1.5px solid #547b98;background:rgba(17,31,48,0.9);text-align:center}
.cefr-stat-val{font:800 22px 'Noto Serif',Georgia,serif;color:#F3D37A}
.cefr-stat-lbl{font-size:12px;color:#b8d4e8;margin-top:2px}
.cefr-grid{display:grid;grid-template-columns:1.1fr 1fr;gap:12px}
.cefr-box{padding:12px 14px;border-radius:10px;border:1.5px solid #547b98;background:rgba(10,19,31,0.92)}
.cefr-box-title{font:700 15px 'Noto Serif',Georgia,serif;color:#F3D37A;margin-bottom:8px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.cefr-zone-row{margin-bottom:8px}
.cefr-zone-meta{display:flex;justify-content:space-between;font-size:12.5px;color:#d8edff;margin-bottom:3px}
.cefr-bar{height:9px;border-radius:6px;background:rgba(255,255,255,0.1);overflow:hidden;border:1px solid rgba(139,201,237,0.25)}
.cefr-bar-fill{height:100%;border-radius:5px;background:linear-gradient(90deg,#38bdf8,#f3d37a)}
.wrong-drill-list{display:flex;flex-direction:column;gap:6px;max-height:220px;overflow-y:auto}
.wrong-drill-item{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 9px;border-radius:8px;border:1px solid rgba(248,113,113,0.4);background:rgba(56,22,28,0.45);font-size:13px;color:#f8ecec}
.wrong-drill-item b{color:#fde68a}
.wrong-drill-btns{display:flex;gap:4px;flex-shrink:0}
.cefr-drill-card{margin-top:8px;padding:12px 14px;border-radius:9px;border:1.5px solid #cfa346;background:rgba(18,24,36,0.96);color:#f6efd9}

.speech-diff-wrap{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px;padding:8px 10px;border-radius:8px;background:rgba(12,20,32,0.9);border:1px solid #456278}
.speech-word{padding:3px 8px;border-radius:6px;font:700 13.5px 'Segoe UI',Arial,sans-serif}
.speech-word.ok{background:rgba(34,197,94,0.22);border:1px solid #4ade80;color:#86efac}
.speech-word.miss{background:rgba(248,113,113,0.22);border:1px solid #f87171;color:#fca5a5}
.mic-btn-rec{border-color:#f87171!important;background:#7f1d1d!important;color:#fee2e2!important;animation:parrypulse .55s ease-in-out infinite alternate}

/* ---------- 7. ĐỢT 3: THÀNH TỰU/DANH HIỆU, TÂN THỦ 4 BƯỚC & MOBILE TOUCH ---------- */
.ach-toast{position:fixed;top:18px;left:50%;transform:translateX(-50%);z-index:10200;display:flex;align-items:center;gap:12px;padding:10px 18px;border-radius:12px;border:2px solid #F3D37A;background:linear-gradient(135deg,rgba(27,22,12,0.96),rgba(18,24,38,0.96));box-shadow:0 12px 32px rgba(0,0,0,0.72),0 0 18px rgba(243,211,122,0.35);color:#fef3c7;font-family:'Noto Serif',Georgia,serif;pointer-events:none;transition:opacity .32s,transform .32s}
.ach-toast.out{opacity:0;transform:translate(-50%,-12px)}
.ach-toast-icon{font-size:26px}
.ach-toast-kicker{font-size:11.5px;font-weight:800;color:#fde047;letter-spacing:.6px}
.ach-toast-title{font-size:16px;font-weight:800;color:#fff7d6}

.ach-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;padding:8px 6px 8px 2px;max-height:60vh;overflow-y:auto}
@media (max-width:760px){.ach-grid{grid-template-columns:1fr}}
.ach-card{display:flex;align-items:center;gap:12px;padding:11px 13px;border-radius:10px;border:1.5px solid #48506b;background:rgba(16,22,34,0.88);color:#cbd5e1}
.ach-card.unlocked{border-color:#C9A24B;background:linear-gradient(145deg,rgba(48,38,16,0.65),rgba(16,24,38,0.94));color:#fef3c7}
.ach-card-ico{font-size:26px;flex-shrink:0;width:42px;height:42px;border-radius:9px;display:grid;place-items:center;background:rgba(10,14,22,0.7);border:1.5px solid #54627e}
.ach-card.unlocked .ach-card-ico{border-color:#F3D37A;box-shadow:0 0 10px rgba(243,211,122,0.28)}
.ach-card-body{flex:1;min-width:0}
.ach-card-title{font:700 15px 'Noto Serif',Georgia,serif;color:#f3d37a}
.ach-card:not(.unlocked) .ach-card-title{color:#94a3b8}
.ach-card-desc{font-size:12.5px;color:#c9d6e5;margin-top:2px}
.ach-card-rew{font-size:11.5px;color:#fde68a;margin-top:3px;font-weight:700}
.ach-equip-btn{padding:6px 11px;border-radius:8px;border:1.5px solid #C9A24B;background:#262b40;color:#F3D37A;font:700 12px 'Segoe UI',Arial,sans-serif;cursor:pointer;white-space:nowrap;flex-shrink:0}
.ach-equip-btn.active{background:#C9A24B;color:#1B1E2B}
.ach-equip-btn:disabled{opacity:.42;cursor:not-allowed;border-color:#48506b;color:#94a3b8}

.onboard-card{position:fixed;left:16px;bottom:56px;width:270px;z-index:9100;padding:10px 12px;border-radius:10px;border:1.8px solid #C9A24B;background:rgba(11,18,32,0.92);color:#fef3c7;font-family:'Segoe UI',Roboto,Arial,sans-serif;box-shadow:0 10px 26px rgba(0,0,0,0.65);pointer-events:auto}
.onboard-head{display:flex;align-items:center;justify-content:space-between;font-size:12px;font-weight:800;color:#fbbf24;margin-bottom:6px}
.onboard-skip{padding:2px 8px;border-radius:6px;border:1px solid #64748b;background:#1e293b;color:#e2e8f0;font-size:11px;font-weight:700;cursor:pointer}
.onboard-step{display:flex;align-items:flex-start;gap:8px;margin-bottom:7px}
.onboard-ico{font-size:20px;line-height:1.1}
.onboard-title{font-size:13px;font-weight:800;color:#fde68a}
.onboard-desc{font-size:11.5px;color:#cbd5e1;line-height:1.35;margin-top:1px}
.onboard-bar{height:5px;border-radius:4px;background:rgba(255,255,255,0.12);overflow:hidden}
.onboard-bar-fill{height:100%;background:linear-gradient(90deg,#38bdf8,#fbbf24);transition:width .25s ease}

.touch-controls-root{position:fixed;inset:0;z-index:8800;pointer-events:none}
.touch-joy-base{position:fixed;left:max(20px,env(safe-area-inset-left));bottom:max(64px,calc(env(safe-area-inset-bottom) + 18px));width:96px;height:96px;border-radius:50%;border:2px solid rgba(243,211,122,0.65);background:rgba(15,23,42,0.45);display:grid;place-items:center;pointer-events:auto;touch-action:none}
.touch-joy-knob{width:42px;height:42px;border-radius:50%;border:2px solid #F3D37A;background:rgba(243,211,122,0.42);pointer-events:none;box-shadow:0 4px 14px rgba(0,0,0,0.45)}
.touch-acts{position:fixed;right:max(18px,env(safe-area-inset-right));bottom:max(96px,calc(env(safe-area-inset-bottom) + 32px));display:flex;flex-direction:column;gap:8px;pointer-events:auto}
#kktv-rotate-guard{display:none;position:fixed;inset:0;z-index:11000;background:rgba(9,11,18,0.92);align-items:center;justify-content:center;padding:24px;text-align:center}
#kktv-rotate-guard.dismissed{display:none!important}
.rotate-card{max-width:320px;padding:22px 20px;border-radius:14px;border:2px solid #C9A24B;background:linear-gradient(180deg,#202436,#141724);color:#F6EFD9;font-family:'Segoe UI',Arial,sans-serif;box-shadow:0 18px 48px rgba(0,0,0,0.75)}
.rotate-ico{font-size:44px;margin-bottom:8px;color:#F3D37A}
.rotate-title{font-size:18px;font-weight:800;color:#fde68a;margin-bottom:6px}
.rotate-desc{font-size:13.5px;color:#cbd5e1;line-height:1.45;margin-bottom:14px}
.rotate-skip{padding:8px 16px;border-radius:8px;border:1.5px solid #C9A24B;background:#23283d;color:#fef3c7;font-size:13px;font-weight:700;cursor:pointer}
@media (orientation:portrait) and (max-width:900px){#kktv-rotate-guard:not(.dismissed){display:flex}}
.touch-act-btn{min-width:74px;padding:9px 12px;border-radius:999px;border:1.8px solid rgba(243,211,122,0.75);background:rgba(15,23,42,0.72);color:#fef3c7;font:800 13px 'Segoe UI',Arial,sans-serif;cursor:pointer;touch-action:none;box-shadow:0 6px 16px rgba(0,0,0,0.45)}
.touch-act-btn.active{background:#C9A24B;color:#1B1E2B;border-color:#fff2a6}

/* ---------- 8. ĐỢT 5: BẢNG PHÍM TẮT [H] ---------- */
.shortcut-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:6px 2px;max-height:62vh;overflow-y:auto}
@media (max-width:760px){.shortcut-grid{grid-template-columns:1fr}}
.shortcut-col{padding:12px 14px;border-radius:10px;border:1.5px solid #C9A24B;background:rgba(14,20,34,0.92)}
.shortcut-col-title{font:700 15px 'Noto Serif',Georgia,serif;color:#F3D37A;margin-bottom:8px;border-bottom:1px solid rgba(201,162,75,0.35);padding-bottom:6px}
.shortcut-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:5px 0;font-size:13.5px;color:#e2e8f0;border-bottom:1px dashed rgba(148,163,184,0.18)}
.shortcut-row:last-child{border-bottom:none}
.shortcut-key{display:inline-block;padding:2px 8px;border-radius:6px;background:#1e293b;border:1.5px solid #C9A24B;color:#fef3c7;font:800 12px Consolas,monospace;white-space:nowrap}

/* ---------- 9. TÚI ĐỒ 3 CỘT RESPONSIVE (CỔ TRANG TỐI GIẢN) ---------- */
.inv-overlay{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;transform:none!important;left:0!important;top:0!important;margin:0!important;padding:18px!important;display:flex!important;align-items:center!important;justify-content:center!important;background:rgba(9,11,18,0.82)!important;border:none!important;border-radius:0!important;z-index:9600!important;box-sizing:border-box}
.inv-shell{width:1224px;height:680px;max-width:100%;max-height:100%;display:flex;flex-direction:column;background:linear-gradient(180deg,#202436 0%,#161926 100%);border:2px solid #C9A24B;border-radius:12px;box-shadow:0 24px 64px rgba(0,0,0,0.82),inset 0 0 0 1px rgba(246,239,217,0.14);overflow:hidden;color:#F6EFD9;font-family:'Segoe UI',Arial,sans-serif}
.inv-topbar{display:flex;align-items:center;justify-content:space-between;gap:8px 12px;padding:8px 14px;background:rgba(12,15,24,0.92);border-bottom:1.5px solid rgba(201,162,75,0.45);flex-wrap:wrap;flex-shrink:0}
.inv-brand-wrap{display:flex;align-items:center;gap:7px;flex-shrink:0;order:1}
.inv-brand{font-family:'Noto Serif',Georgia,serif;font-size:16.5px;font-weight:700;color:#F3D37A;white-space:nowrap}
.inv-chip{padding:3px 9px;border-radius:999px;background:#23283d;border:1px solid #47506c;font-size:12px;font-weight:700;color:#e2e8f0;white-space:nowrap}
.inv-chip.coin{border-color:#C9A24B;color:#fde68a;background:rgba(201,162,75,0.14)}
.inv-hero-strip{display:flex;align-items:center;gap:8px;flex:1 1 100%;justify-content:center;flex-wrap:nowrap;min-width:0;order:3;padding-top:2px;border-top:1px solid rgba(201,162,75,0.18)}
.inv-hpill{display:flex;align-items:center;gap:6px;padding:4px 12px;border-radius:999px;border:1.5px solid #3f4864;background:#1a1f30;color:#cbd5e1;font-size:12px;font-weight:700;cursor:pointer;flex-shrink:0;transition:border-color .14s,background .14s}
.inv-hpill:hover{border-color:#C9A24B}
.inv-hpill.active{border-color:#F3D37A;background:rgba(201,162,75,0.22);color:#fef3c7}
.inv-hpill img{width:24px;height:24px;border-radius:50%;object-fit:contain;background:#0f131f}
.inv-hname{white-space:nowrap}
.inv-dot{width:7px;height:7px;border-radius:50%;background:#64748b;flex-shrink:0}
.inv-dot.in{background:#4ade80;box-shadow:0 0 6px #4ade80}
.inv-nav-row{display:flex;align-items:center;gap:5px;flex-shrink:0;flex-wrap:nowrap;order:2}
.inv-nav-btn{padding:6px 10px;border-radius:8px;border:1.5px solid #4a5370;background:#1e2336;color:#F6EFD9;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap}
.inv-nav-btn:hover,.inv-nav-btn.active{border-color:#F3D37A;background:#C9A24B;color:#1B1E2B}
.inv-nav-btn.close{background:#5d2124;border-color:#e08c8c;color:#fee2e2}
.inv-nav-btn.close:hover{background:#8b2c30;color:#fff}
.inv-toast{padding:6px 14px;text-align:center;font-size:13px;font-weight:700;color:#fef08a;background:linear-gradient(90deg,rgba(201,162,75,0.08),rgba(201,162,75,0.26),rgba(201,162,75,0.08));border-bottom:1px solid rgba(201,162,75,0.35)}
.inv-toast.hidden{display:none}
.inv-body{flex:1;min-height:0;display:grid;grid-template-columns:312px 1fr 296px;gap:12px;padding:12px;overflow:hidden}
.inv-col{display:flex;flex-direction:column;gap:9px;min-width:0;min-height:0;background:rgba(15,18,29,0.72);border:1.5px solid rgba(201,162,75,0.28);border-radius:10px;padding:11px;overflow:hidden}
.inv-col-head{font-family:'Noto Serif',Georgia,serif;font-size:15.5px;font-weight:700;color:#F3D37A;border-bottom:1px solid rgba(201,162,75,0.28);padding-bottom:6px}
.inv-subtabs{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.inv-subtab{padding:7px 8px;border-radius:8px;border:1.5px solid #414a66;background:#181c2c;color:#cbd5e1;font-size:12.5px;font-weight:700;cursor:pointer}
.inv-subtab.active{border-color:#F3D37A;background:rgba(201,162,75,0.24);color:#fef3c7}
.inv-left-content{flex:1;min-height:0;display:flex;flex-direction:column;gap:9px;overflow-y:auto;padding-right:2px}
.inv-portrait-card{display:flex;align-items:center;gap:11px;padding:9px;border-radius:10px;background:radial-gradient(circle at 22% 50%,rgba(201,162,75,0.2),transparent 65%),#121623;border:1.5px solid rgba(201,162,75,0.35)}
.inv-hero-img{width:82px;height:82px;object-fit:contain;flex-shrink:0;filter:drop-shadow(0 6px 12px rgba(0,0,0,0.65))}
.inv-hero-meta{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
.inv-hero-title{font-family:'Noto Serif',Georgia,serif;font-size:16px;font-weight:700;color:#fef3c7}
.inv-hero-sub{font-size:12px;color:#F3D37A;font-weight:700}
.inv-team-btn{align-self:flex-start;padding:4px 10px;border-radius:999px;border:1.5px solid #4a5370;background:#1e2438;color:#cbd5e1;font-size:11.5px;font-weight:700;cursor:pointer}
.inv-team-btn.in{border-color:#4ade80;color:#86efac;background:rgba(34,197,94,0.14)}
.inv-slots-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.inv-slot{height:72px;padding:4px 3px;border-radius:9px;border:2px solid #414a66;background:#131724;color:#cbd5e1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;cursor:pointer;min-width:0}
.inv-slot:hover,.inv-slot.sel{border-color:#F3D37A;background:#1e2438}
.inv-slot img{width:34px;height:34px;object-fit:contain}
.inv-slot-lbl,.inv-slot-empty{font-size:10.5px;font-weight:700;color:#e2e8f0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.inv-slot-empty{color:#94a3b8}
.inv-slot.r-Hiếm,.inv-item.r-Hiếm,.inv-rar.r-Hiếm{border-color:#38bdf8}
.inv-slot.r-Sửthi,.inv-item.r-Sửthi,.inv-rar.r-Sửthi{border-color:#c084fc}
.inv-slot.r-Huyềnthoại,.inv-item.r-Huyềnthoại,.inv-rar.r-Huyềnthoại{border-color:#F3D37A;box-shadow:0 0 10px rgba(243,211,122,0.28)}
.inv-stats-compact{display:grid;grid-template-columns:repeat(5,1fr);gap:4px}
.inv-scell{padding:6px 2px;border-radius:7px;background:#131724;border:1px solid #303752;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:10px;color:#94a3b8}
.inv-scell b{font-size:12.5px;color:#F6EFD9}
.inv-tabs{display:flex;gap:5px;flex-wrap:wrap}
.inv-tab{padding:5px 9px;border-radius:8px;border:1.5px solid #3f4864;background:#151928;color:#cbd5e1;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap}
.inv-tab.active{border-color:#F3D37A;background:rgba(201,162,75,0.24);color:#fef3c7}
.inv-tools{display:flex;gap:8px;align-items:center}
.inv-search{flex:1;min-width:0;padding:7px 10px;border-radius:8px;border:1.5px solid #3f4864;background:#101421;color:#F6EFD9;font-size:13px;outline:none}
.inv-search:focus,.inv-sort:focus{border-color:#F3D37A}
.inv-sort{padding:7px 8px;border-radius:8px;border:1.5px solid #3f4864;background:#101421;color:#F6EFD9;font-size:12.5px;cursor:pointer}
.inv-grid{flex:1;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:7px;align-content:start;padding:2px}
.inv-item{position:relative;min-height:86px;padding:7px 4px 5px;border-radius:9px;border:2px solid #414a66;background:#131724;color:#F6EFD9;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;cursor:pointer;min-width:0}
.inv-item:hover{border-color:#C9A24B;background:#1d2336}
.inv-item.sel{outline:2.5px solid #F3D37A;outline-offset:1px;background:#222840}
.inv-item img{width:44px;height:44px;object-fit:contain}
.inv-qty{position:absolute;right:5px;top:4px;font-size:11px;font-weight:800;color:#fef3c7;text-shadow:0 1px 3px #000}
.inv-up-badge{position:absolute;left:4px;top:3px;width:18px;height:18px;border-radius:50%;display:grid;place-items:center;background:#16a34a;color:#fff;font-size:11px;font-weight:900;box-shadow:0 2px 6px rgba(0,0,0,0.6)}
.inv-item-name{font-size:10.5px;font-weight:700;color:#e2e8f0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.inv-empty-state{grid-column:1/-1;padding:28px 12px;text-align:center;color:#94a3b8;font-size:13.5px}
.inv-det-empty{font-size:13.5px;color:#b8c0d4;line-height:1.5;padding:12px 4px}
.inv-det-showcase{display:flex;align-items:center;gap:12px;padding:10px;border-radius:10px;border:2px solid #414a66;background:#121623}
.inv-det-showcase img{width:64px;height:64px;object-fit:contain;flex-shrink:0}
.inv-det-meta{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}
.inv-det-name{font-family:'Noto Serif',Georgia,serif;font-size:16px;font-weight:700;color:#fef3c7}
.inv-det-badges{display:flex;gap:5px;flex-wrap:wrap}
.inv-rar,.inv-slot-tag{padding:2px 7px;border-radius:6px;font-size:11px;font-weight:700;border:1px solid #4a5370;background:#1f2538;color:#e2e8f0}
.inv-det-desc{font-size:13px;color:#cbd5e1;line-height:1.45}
.inv-det-stats,.inv-det-cmp{padding:9px 10px;border-radius:9px;background:#121623;border:1px solid #303752;display:flex;flex-direction:column;gap:5px}
.inv-det-sthead{font-size:12px;font-weight:800;color:#F3D37A;margin-bottom:2px}
.inv-strow{display:flex;justify-content:space-between;font-size:13px;color:#cbd5e1}
.inv-diff.up{color:#4ade80}
.inv-diff.down{color:#f87171}
.inv-diff.flat{color:#94a3b8}
.inv-det-acts{margin-top:auto;display:flex;flex-direction:column;gap:7px;padding-top:6px}
.inv-act-btn{min-height:44px;padding:8px 14px;border-radius:9px;border:1.5px solid #C9A24B;font-size:14px;font-weight:800;cursor:pointer;transition:transform .12s,filter .12s}
.inv-act-btn:hover{filter:brightness(1.08)}
.inv-act-btn:active{transform:scale(0.98)}
.inv-act-btn.primary{background:linear-gradient(180deg,#d8ad4e,#a87d28);color:#151824}
.inv-act-btn.heal{background:linear-gradient(180deg,#22c55e,#15803d);border-color:#86efac;color:#f0fdf4}
.inv-act-btn.alt{background:#23283d;color:#F6EFD9}
.inv-act-btn.full{width:100%}
.inv-pet-list{display:flex;flex-direction:column;gap:7px}
.inv-pet-card{display:flex;align-items:center;gap:9px;padding:8px;border-radius:9px;border:1.5px solid #3f4864;background:#131724}
.inv-pet-card.active{border-color:#F3D37A;background:rgba(201,162,75,0.14)}
.inv-pet-icon{width:46px;height:46px;flex-shrink:0;background-repeat:no-repeat;background-size:auto 46px;background-position:left center;image-rendering:pixelated;border-radius:8px;background-color:#0d101b}
.inv-pet-info{flex:1;min-width:0}
.inv-pet-name{font-size:13.5px;font-weight:800;color:#fef3c7}
.inv-pet-desc{font-size:11.5px;font-weight:700;color:#7dd3fc}
.inv-pet-bonus{font-size:10.5px;color:#94a3b8;line-height:1.3}
.inv-pet-btns{display:flex;flex-direction:column;gap:4px;flex-shrink:0}
.inv-pet-btn{padding:4px 9px;border-radius:7px;border:1.5px solid #4a5370;background:#1e2438;color:#e2e8f0;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap}
.inv-pet-btn.on{border-color:#F3D37A;color:#fef08a}
.inv-pet-btn.mount{border-color:#38bdf8;color:#bae6fd}
.inv-pet-btn.mount.on{background:#C9A24B;color:#1B1E2B;border-color:#fff2a6}
`
