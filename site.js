{
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
const page=document.body.dataset.page;
const DRIVE='https://drive.google.com/drive/folders/1ueuAKjAWs-2kzRgnDfTUh5-ZRg0n6YDg';

/* Projects in display order. Every number comes from the lab summaries, the RoboSoft paper, course reports and slides. */
const P=[
{id:'worma',k:'c1',t:'WorMa',sub:'Amphibious worm robot',when:'Sept 2026 – present',ctx:'PREMA Lab, CREO · NYU Tandon · MS project',
 brief:'MuJoCo digital twin, imitation learning with PPO fine-tuning, and a physical robot that now runs the simulator’s gait.',
 sum:'Amphibious robots have to cross from land into water without changing robots. I built WorMa’s digital twin, controllers and learned policy, and the physical robot now runs the simulator’s traveling-wave gait untethered.',
 role:'I own it end to end: simulation, controllers, learning, electronics and hardware.',team:'PI Prof. Nana Obayashi',
 res:'Imitation + PPO policy: 5/5 land-to-water successes in simulation, vs 0/5 for PPO from scratch.',
 problem:['A five-link robot has to crawl on land, cross a shoreline and dive, using one body and one gait family.','Buoyancy, drag and internal water transfer all change as it moves between media, so the controller can’t be tuned for one environment.'],
 process:['MuJoCo twin of the five-link body with land, water and shoreline scenes, buoyancy and ballast-transfer physics, three simulated IMUs and a depth probe (250 Hz physics, 50 Hz control).','One dependency-free traveling-wave gait shared by simulator and robot: 0.48 rad amplitude, up to 0.8 Hz, 1.15 rad phase lag, polarity flipped between land and water.','Autonomous mission controller (crawl, shoreline, dive, goal tracking), then behaviour cloning from it and PPO fine-tuning on a 39-feature observation with 4-step history.','Incline estimator fusing two WT901 IMUs with servo joint angles.','Hardware: waterproofed Dynamixel XL430 tests, migration to Feetech STS3215 bus servos with my own test and endurance tools, a KiCad IMU shield, 2S LiPo power, and an Arduino UNO Q stack (gait on Zephyr at 50 Hz over 1 Mbaud UART, Xbox control over Bluetooth).'],
 outcome:['Learned policy: 1.86–1.96 m progress in 55–68 s across 5 seeds; PPO from scratch reached only 0.40–0.69 m in 180 s.','Mission controller reached a 0.30 m-deep goal within 0.37 cm horizontal and 1.45 cm depth.','Slope estimate within 1° on four surfaces (0–20°), where one raw IMU is off by 30–45°.','STS3215 30-minute endurance: 0% communication failures; XL430 ran 15 min submerged with no leaks.','The physical robot runs the gait untethered on a 2S LiPo.'],
 lessons:['The learned policy is mostly imitation: the behaviour-cloned policy already succeeded before 2,048 PPO steps, so I describe it as imitation learning with PPO fine-tuning.','Locomotion results come from an uncalibrated model. Next: measure mass, buoyancy, drag and pump rate on the robot, run 15 s hardware trials, and tune the gait with Bayesian optimisation.'],
 tools:['MuJoCo','Gymnasium','Stable-Baselines3','PyTorch','Zephyr','Arduino UNO Q','KiCad','Bus servos'],
 vid:'media/worma_land_to_water.mp4',poster:'media/thumb_worma.jpg',vcap:'MuJoCo: the learned policy crawls off the shore and dives (3× speed).',clip:'media/mq_worma.mp4',thumb:'media/thumb_worma.jpg',
 demo:'https://drive.google.com/drive/folders/1zTPyrJM6b-zG2gDgKv4wlRKjvHxKPWEd'},
{id:'ciri',k:'c2',t:'CIRI',sub:'Cat-inspired retractable claws with soft hinges',when:'Sept – Nov 2026',ctx:'PREMA Lab, CREO · paper submitted to RoboSoft 2027',
 brief:'Simulation-guided soft-hinge claws: 10/10 climbs vs 2/10 for a rigid claw, with load-cell testing to check the simulation.',
 sum:'Needle claws on soft, fibrous surfaces slip, bend or break because a rigid joint concentrates load at the needle. Replacing the joint with a tendon-driven TPU flexure hinge, guided by simulation, made the robot climb in 10/10 trials vs 2/10.',
 role:'I built the MuJoCo simulation, the load-cell pull rig and data pipeline, and the CPG gait.',team:'PREMA Lab team; hinge model by my PhD mentor, Daniil Filimonov',
 res:'10/10 climbs on both substrates vs 2/10 rigid; 16% faster crawling (3.69 vs 3.18 cm/s); fully bent needles 8 → 1 in 15 pull tests.',
 problem:['A rigid claw can’t adapt its angle as a soft surface stretches, and every engagement impact goes straight into the needle.','We needed a joint compliant enough to absorb impacts but stiff enough to transmit climbing force.'],
 process:['Simulation: rigid-body + deformable MuJoCo model of the dual-arm climber on a towel membrane (153 vertices, 256 triangles), with compliant, breakable spring–damper needle attachments; hinge stiffness from the analytical model, so thickness and angle can be swept before printing.','Pull rig: a Dynamixel XC430 pulls a claw cart at 15 mm/s while a 5 kg load cell on an HX711 logs force at 80 Hz; every trial saves raw samples with angle, material, hinge, outcome and notes.','Swept 22.4° to 52.4° in 10° steps, five repetitions per condition, on towel and PU foam.','Gait: an open-loop central pattern generator of four coupled phase oscillators, on an ESP32, tuned live from a web dashboard.'],
 outcome:['Towel peak force hit 48 N at 32.4°, but 22.4° was chosen for the best force-to-variance trade-off.','TPU hinges gave lower but far more repeatable peak forces that tracked the simulation closely, and deflected 1.6× more than PLA.','Rigid claws bent needles and one PLA hinge fractured; the soft-hinge robot finished a combined crawl, steer and climb task the rigid one failed.'],
 lessons:['Compliance traded away some precision: the rigid claw had less horizontal drift and a tighter turning radius.','The towel parameters are assumed rather than calibrated, so the simulation compares trends across designs instead of predicting absolute performance.'],
 tools:['MuJoCo','Deformable contact','HX711 load cell','Dynamixel','Data logging','CPG','ESP32','TPU flexures'],
 vid:'media/ciri_robot_vs_mujoco.mp4',poster:'media/thumb_ciri.jpg',vcap:'Left: the robot on towel (1.8× speed). Right: the MuJoCo simulation of the same climb (6× simulated time).',clip:'media/mq_ciri.mp4',thumb:'media/thumb_ciri.jpg',
 demo:'https://drive.google.com/drive/folders/1iXYajJVCxqCgrLHQqBPgp3xgPJ02CE6V'},
{id:'touchline',k:'c3',t:'Touchline',sub:'Hierarchical multi-agent RL for football',when:'Fall 2026',ctx:'',
 brief:'I built the manager: a learned agent that reads the match and sets tactics and duties for an RL football team in full 11 v 11.',
 sum:'Can a manager that changes instructions mid-match beat sticking to one tactic? Our team built a two-level RL side in a patched Google Research Football. My part was the manager: the top-level agent that decides how the team plays.',
 role:'I built the manager agent. Teammates built the player and goalkeeper policies and the patched game.',team:'',
 res:'The manager learned the winning tactic for each opponent: gegenpressing against a human-like bot, chosen in all 1,881 of its test decisions.',
 problem:['Fixed tactics can’t react to the score or to how the opponent plays.','The question for the manager: talking to players only through readable duties, can a learned coach adapt better than any fixed tactic?'],
 process:['Designed the manager as the top level of the hierarchy: it observes the score, the clock and the opponent, and about every 10 s sets the team tactic and per-player duties.','Kept the interface readable: players receive duties, not hidden signals, so every manager decision can be inspected.','Trained it with PPO in full 11 v 11 matches on top of the team’s player policies (one MAPPO policy shared by ten outfield players, plus a goalkeeper).','Evaluated its decisions against different opponents to see whether it adapts or settles on one tactic.'],
 outcome:['Against a human-like bot, the manager picked gegenpressing in all 1,881 test decisions, and gegenpressing won by 2.8–0.2 goals per match.','Against the game’s own AI, a compact shape won instead: the manager’s best choice depends on the opponent.'],
 lessons:['Within one opponent, switching tactics mid-match didn’t pay: a learned manager converges on the single best tactic.','To make a manager truly adaptive, train it against a pool of varied opponents so no one tactic always wins.'],
 tools:['PPO','Hierarchical RL','Multi-agent RL','Python','Google Research Football'],
 vid:'media/mq_touchline.mp4',poster:'media/thumb_touchline.jpg',vcap:'Match footage from training.',clip:'media/mq_touchline.mp4',thumb:'media/thumb_touchline.jpg',demo:''},
{id:'depthgate',k:'c4',t:'DepthGate',sub:'Depth-gated UKF localization with closed-loop control',when:'Spring 2026',ctx:'',
 brief:'An overhead depth camera tracks a robot with a depth-gated UKF at ≈25 Hz and drives it to goals over Wi-Fi.',
 sum:'Track a differential-drive robot from a fixed overhead depth camera and drive it to clicked goals. An empty-scene depth baseline plus colour gating cuts 307,200 pixels per frame to a few hundred high-confidence ones, feeding a four-state UKF that closes the loop at about 25 Hz.',
 role:'Co-built the full system: perception pipeline, UKF, calibration and closed-loop controller.',team:'',
 res:'Converges to sequential goals within an 11 cm tolerance, running end to end at ≈25 Hz on a single CPU thread.',
 problem:['A fixed overhead camera has to find a small robot among background clutter in every frame, in real time.','An EKF struggles here: ray-casting against the robot gives discontinuous Jacobians right at its silhouette, where the information is.'],
 process:['Intel RealSense D435 at 110 cm over a 76 × 102 cm workspace; the robot runs an ESP32 UDP server for PWM commands and encoder telemetry.','Stage 1: a per-pixel empty-scene depth baseline gate (3σ) removes 85–95% of pixels in under 1 ms.','Stage 2: ray-cast a cylinder at the predicted state and combine depth and HSV colour into a per-pixel responsibility γ, summarized as a γ-weighted centroid plus heading from the robot’s wedge cut-out.','Four-state UKF (x, y, z, θ) with measurement noise scaled by 1/Σγ, so weak frames count less.','Calibrated the PWM-to-velocity map from trials: 16.325 counts/cm (n = 11) and 132.7°/s yaw rate (n = 10).','Two-phase TURN/DRIVE go-to-pose controller over UDP, extended to follow planned waypoint paths through a maze layout.'],
 outcome:['≈25 Hz end to end on one laptop CPU thread (≈10 ms capture, ≈12 ms γ field, ≈1 ms UKF).','Reached two sequential goals, 85 cm and 62 cm away, within 11 cm in about 5 s and 6 s.','Stable measurement strength (Σγ around 4,000–5,000) throughout active tracking.'],
 lessons:['Calibrating yaw with the 20 cm body diameter instead of the 18 cm wheelbase under-estimated yaw rate by 13%; correcting it raised 117.5 to 132.7°/s across the filter and controller.','Next: motion-capture or AprilTag ground truth, a per-pixel UKF update, and an ablation of each gating stage.'],
 tools:['UKF','Intel RealSense','OpenCV','Python','ESP32','UDP','Calibration'],
 vid:'media/depthgate_maze.mp4',poster:'media/thumb_depthgate.jpg',vcap:'Overhead camera view: the UKF pose estimate tracks the robot along a planned path (1.5× speed).',clip:'media/depthgate_goal.mp4',thumb:'media/thumb_depthgate.jpg',demo:''},
{id:'tankbot',k:'c5',t:'TankBot',sub:'All-terrain robot with an onboard LLM',when:'Jan – May 2026',ctx:'',
 brief:'Tracked robot that carries open liquids on a ±2° stabilized platform while a Jetson turns LLM tool calls into motion.',
 sum:'The goal: carry open containers over uneven ground without spilling. I owned the stabilization system, which holds the payload within ±2° at 100 Hz while a Jetson handles LLM-driven commands.',
 role:'I owned the stabilization controller and the plant model.',team:'',
 res:'Two-axis payload held within ±2° at 100 Hz.',
 problem:['Custom TPU tracks pushed disturbances from the drivetrain into the platform.','The first PID controller recovered slowly and jittered after every bump.'],
 process:['Modelled the platform as an inverted pendulum on a moving cart using Lagrangian mechanics.','Replaced PID with pole-placement state feedback after logged IMU data showed poor disturbance rejection; complementary-filter IMU fusion.','Three tiers: Jetson Orin (NixOS) for host-side inference, an Arduino Mega for drive and an Arduino Uno for stabilization.','Dockerized FastAPI/WebSocket server maps Llama 3.1 tool calls (Ollama) to motor commands; WireGuard-tunnelled public gateway.'],
 outcome:['Stable payload attitude within ±2° at 100 Hz.','Internet-reachable robot driven by natural-language commands.'],
 lessons:['Diagnose with logged data before changing hardware.','Keep real-time control on its own microcontroller: timing jitter from the Jetson hurt the loop until stabilization moved off it.'],
 tools:['Jetson Orin','Pole placement','Arduino','FastAPI','Docker','Ollama','WireGuard'],
 vid:'media/mq_tankbot.mp4',poster:'media/thumb_tankbot.jpg',vcap:'TankBot driving.',clip:'media/mq_tankbot.mp4',thumb:'media/thumb_tankbot.jpg',
 demo:'https://drive.google.com/drive/folders/1Uf6yE9DsoBVAA865nZWGS0uQL8QfFuZo'},
{id:'navbot',k:'c6',t:'SLAM NavBot',sub:'Autonomous mapping robot',when:'Jan 2026',ctx:'',
 brief:'Untethered ROS robot running 2D LiDAR SLAM on a Raspberry Pi.',
 sum:'An untethered ROS robot that maps rooms and localizes itself with onboard 2D LiDAR SLAM.',
 role:'Build, integration and tuning.',team:'',
 res:'Stable localization across multi-room tests.',
 problem:['Localization drifted across rooms with default settings.'],
 process:['Raspberry Pi with an RPLidar A1 running 2D LiDAR SLAM for occupancy-grid mapping and pose estimation.','Compared two SLAM implementation approaches; tuned scan matching and update rates.'],
 outcome:['Stable localization across multi-room tests.'],lessons:[],
 tools:['ROS','SLAM','LiDAR','Raspberry Pi','Python'],
 vid:'',img:'media/thumb_navbot.jpg',thumb:'media/thumb_navbot.jpg',clip:'',
 demo:'https://drive.google.com/drive/folders/1JPw3qK_kJx8BKVam19Gwxmf4KVOUL4sy'},
{id:'vela',k:'c7',t:'VELA',sub:'Plantar-pressure smart insole',when:'2026',ctx:'Hardware prototype',
 brief:'16-sensel insole streaming a live pressure heat map, with early walk-vs-stand classification.',
 sum:'A wearable insole that maps foot pressure in real time and tells walking from standing.',
 role:'Sensor build, firmware and live viewer.',team:'',
 res:'Live 16-channel heat map in the browser; early walk-vs-stand classification.',
 problem:['Plantar pressure is usually measured with lab equipment, not something you can wear all day.'],
 process:['16-sensel Velostat insole on a flex PCB, read through a CD74HC4067 analog multiplexer by a Seeed XIAO ESP32-C6.','Browser heat-map viewer over Web Serial with auto-zero, auto scale, smoothing, deadband, CSV recording, replay and demo modes.','Python tool that renders static heat maps from saved logs.'],
 outcome:['Working prototype collecting real plantar-pressure data.'],
 lessons:['The map shows conductance above rest (µS), not calibrated force yet.','Three sensels aren’t responding yet, and the ESP32-C6 ADC saturates on very hard presses.'],
 tools:['ESP32-C6','Analog mux','Flex PCB','Velostat','Web Serial','Python'],vid:'media/vela_heatmap.mp4',poster:'media/thumb_vela.jpg',vcap:'Live viewer: the pressure map lights up under the forefoot and heel as weight shifts on the insole.',thumb:'media/thumb_vela.jpg',clip:'',demo:''},
{id:'pendulum',k:'c8',t:'Inverted pendulum',sub:'Self-balancing reaction wheel',when:'Fall 2025',ctx:'',
 brief:'Reaction-wheel pendulum modelled from first principles and balanced with state feedback.',
 sum:'A reaction-wheel inverted pendulum balanced through physics-based modelling and state feedback instead of heuristic tuning.',
 role:'Mechanical design, modelling, hardware assembly and integration.',team:'',
 res:'Balanced upright and rejected small disturbances on real hardware.',
 problem:['An inverted pendulum is open-loop unstable; the goal was balance from a first-principles model.'],
 process:['Lagrangian dynamics linearized about upright into a state-space model; PD state feedback with gains tuned in MATLAB.','3D-printed frame, flywheel and couplers designed in Fusion 360; Arduino Mega reads a quadrature encoder on interrupts and drives a DC motor through a BTS7960 driver.','Iterated the flywheel from 30% to 100% infill to store more momentum before motor saturation.'],
 outcome:['Stable balance near upright under small disturbances.'],
 lessons:['The heavier flywheel drew more current and burned out the motor driver: next time, a higher-current driver.','Next steps: LQR, a state observer and swing-up control.'],
 tools:['Lagrangian modelling','State feedback','MATLAB','Arduino','Fusion 360'],vid:'',img:'',thumb:'',clip:'',demo:''},
{id:'synapsense',k:'c9',t:'SynapSense',sub:'Seizure-detection wearable',when:'Fall 2026',ctx:'',
 brief:'RTOS wrist wearable that sends seizure alerts and episode durations to a phone over BLE.',
 sum:'A wrist-worn seizure-detection wearable running real-time firmware on a Seeed XIAO nRF52840 Sense.',
 role:'Embedded firmware and hardware.',team:'',
 res:'Raises seizure alerts on the wrist and sends them to a phone over BLE, with a confidence value and episode duration.',
 problem:[],process:['Real-time embedded firmware for a wrist wearable on the XIAO nRF52840 Sense.','Pushes events to a phone over a custom BLE GATT service with notify characteristics: seizure alerts with a confidence value (e.g. "SEIZURE#3 98%") and end-of-episode messages with duration (e.g. "ENDED#4 29s").','Custom 3D-printed wrist enclosure on a standard watch strap.'],outcome:['Working wrist-worn prototype that sends live seizure and episode-end notifications to a phone over Bluetooth Low Energy.'],lessons:[],
 tools:['RTOS','nRF52840','Bluetooth LE','GATT','Wearables','3D printing'],vid:'media/synapsense_wrist.mp4',poster:'media/thumb_synapsense.jpg',vcap:'Simulated seizure-like shaking of the hand, the motion SynapSense detects from the wrist.',thumb:'media/thumb_synapsense.jpg',clip:'',demo:''}
];

/* Extra footage shown in the on-page viewer (all silent) */
const MORE={
 worma:[{v:'media/more/worma_rl_rollout.mp4',c:'MuJoCo: the imitation + PPO policy’s full land-to-water rollout.'},{v:'media/more/worma_sim_twin.mp4',c:'MuJoCo digital twin: the five-link body and its traveling-wave gait in the simulator.'}],
 ciri:[{v:'media/more/ciri_trials.mp4',c:'Climbing trials side by side: flexible TPU hinges vs a fixed PLA foot.'},{i:'media/more/ciri_photo.jpg',c:'The dual-arm climber with its tendon-driven claws.'}],
 tankbot:[{v:'media/more/tankbot_drive.mp4',c:'Driving TankBot from the laptop.'},{i:'media/more/tankbot_photo.jpg',c:'TankBot with its two-axis stabilized payload platform.'}],
 navbot:[{v:'media/more/navbot_run_a.mp4',c:'Localization run: live map and encoder readout during a trial.'},{v:'media/more/navbot_run_b.mp4',c:'Tracking view: camera feed, masks and the estimated path.'}]
};
const moreBtn=(id,cls)=>MORE[id]?`<button type="button" class="${cls||'btn'}" data-more="${id}">More footage · ${MORE[id].length}</button>`:'';
(function(){
 let dlg,cur=null,idx=0;
 const build=()=>{
  dlg=document.createElement('dialog');dlg.className='mf';
  dlg.innerHTML=`<div class="mf-top"><p class="meta" id="mfTitle"></p><button type="button" class="mf-x" aria-label="Close">Close ✕</button></div>
  <div class="mf-stage"><button type="button" class="mf-nav mf-prev" aria-label="Previous">‹</button><div class="mf-media" id="mfMedia"></div><button type="button" class="mf-nav mf-next" aria-label="Next">›</button></div>
  <p class="mf-cap" id="mfCap"></p><div class="mf-thumbs" id="mfThumbs"></div>`;
  document.body.appendChild(dlg);
  dlg.querySelector('.mf-x').onclick=()=>dlg.close();
  dlg.querySelector('.mf-prev').onclick=()=>show(idx-1);
  dlg.querySelector('.mf-next').onclick=()=>show(idx+1);
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',()=>{const v=dlg.querySelector('video');if(v)v.pause();$('mfMedia').innerHTML=''});
  dlg.addEventListener('keydown',e=>{if(e.key==='ArrowRight')show(idx+1);if(e.key==='ArrowLeft')show(idx-1)});
 };
 const show=i=>{
  const list=MORE[cur];idx=(i+list.length)%list.length;const m=list[idx];
  $('mfMedia').innerHTML=m.v?`<video src="${esc(m.v)}" controls autoplay muted loop playsinline></video>`:`<img src="${esc(m.i)}" alt="${esc(m.c)}">`;
  $('mfCap').textContent=m.c+'  ('+(idx+1)+' / '+list.length+')';
  [...$('mfThumbs').children].forEach((b,j)=>b.classList.toggle('on',j===idx));
  dlg.querySelectorAll('.mf-nav').forEach(b=>b.hidden=list.length<2);
 };
 const open=id=>{
  if(!MORE[id])return; if(!dlg)build(); cur=id;
  const p=P.find(x=>x.id===id);
  dlg.className='mf '+(p?p.k:'');
  $('mfTitle').textContent=(p?p.t:'')+' · more footage';
  $('mfThumbs').innerHTML=MORE[id].map((m,j)=>`<button type="button" aria-label="Item ${j+1}">${m.v?'▶ Video':'Photo'} ${j+1}</button>`).join('');
  [...$('mfThumbs').children].forEach((b,j)=>b.onclick=()=>show(j));
  dlg.showModal();show(0);
 };
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-more]');if(b){e.preventDefault();open(b.dataset.more)}});
})();

const NUMS=[['5 of 5','WorMa made it from land into water every time with our learned controller in simulation; the standard approach made it 0 times.','c1'],['10 of 10','climbs succeeded with CIRI’s soft-hinge claw, versus 2 of 10 with a rigid claw.','c2'],['1,881 of 1,881','test decisions where my Touchline manager chose the tactic that wins against a human-like opponent.','c3'],['25× a second','DepthGate works out where the robot is and steers it, running on a single laptop processor core.','c4'],['Within 2°','TankBot keeps its payload level while it drives, correcting itself 100 times a second.','c5']];

/* nav state + theme */
document.querySelectorAll('nav .links a').forEach(a=>{if(a.dataset.p===page)a.setAttribute('aria-current','page')});
const root=document.documentElement,btn=$('theme');
const cur=()=>root.getAttribute('data-theme')==='light'?'light':'dark';
const label=()=>{if(btn)btn.textContent=cur()==='light'?'Dark':'Bright'};
const flip=()=>{const t=cur()==='light'?'dark':'light';root.setAttribute('data-theme',t);try{localStorage.setItem('pf-theme',t)}catch(e){}label()};
if(btn)btn.addEventListener('click',flip);
document.addEventListener('keydown',e=>{if((e.key==='t'||e.key==='T')&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/input|textarea|select/i.test(e.target.tagName))flip()});
label();

const media=(p,cls)=>p.vid?`<div class="v ${cls||''}"><video src="${esc(p.vid)}" ${p.poster?`poster="${esc(p.poster)}"`:''} autoplay muted loop playsinline preload="metadata"></video></div>${p.vcap?`<p class="cap">${esc(p.vcap)}</p>`:''}`
 : p.img?`<div class="v"><img src="${esc(p.img)}" alt="${esc(p.t)}" loading="lazy"></div>`
 : `<div class="ph">${esc(p.t)} · photo coming</div>`;
const list=(h,a)=>a&&a.length?`<div><h4>${h}</h4><ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:'';

/* HOME: brief */
if(page==='home'){
 const R=P.filter(p=>p.clip||p.thumb).slice(0,5);
 $('rv').innerHTML=R.map((p,k)=>`<a href="projects.html#${p.id}" class="${k?'':'on'}">${p.clip?`<video src="${esc(p.clip)}" muted loop playsinline preload="${k?'metadata':'auto'}"></video>`:`<img src="${esc(p.thumb)}" alt="${esc(p.t)}">`}</a>`).join('')+`<div class="dots">${R.map((p,k)=>`<button type="button" aria-label="Show ${esc(p.t)}" class="${k?'':'on'}"></button>`).join('')}</div>`;
 let ri=0;const sl=[...$('rv').querySelectorAll('a')],dt=[...$('rv').querySelectorAll('.dots button')];
 const show=k=>{ri=k;sl.forEach((x,j)=>{x.classList.toggle('on',j===k);const v=x.querySelector('video');if(v){if(j===k){v.currentTime=0;v.play().catch(()=>{})}else v.pause()}});dt.forEach((x,j)=>x.classList.toggle('on',j===k));$('rcap').textContent=R[k].t+': '+R[k].sub};
 let timer;const restart=()=>{clearInterval(timer);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)timer=setInterval(()=>show((ri+1)%R.length),6000)};
 dt.forEach((d,k)=>d.addEventListener('click',()=>{show(k);restart()}));show(0);restart();
 $('stats').innerHTML=NUMS.map(([b,s,c])=>`<div class="${c}"><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('');
 $('cards').innerHTML=P.slice(0,4).map(p=>`<a class="card ${p.k}" href="projects.html#${p.id}"><div class="im">${p.clip?`<video src="${esc(p.clip)}" poster="${esc(p.thumb)}" muted loop playsinline preload="none"></video>`:`<img src="${esc(p.thumb)}" alt="" loading="lazy">`}</div><div class="tx"><p class="meta">${esc(p.ctx||p.when)}</p><h3><span class="nm">${esc(p.t)}</span>: ${esc(p.sub)}</h3><p>${esc(p.brief)}</p><span class="go">Read the full project →</span></div></a>`).join('');
 document.querySelectorAll('.card').forEach(c=>{const v=c.querySelector('video');if(!v)return;c.addEventListener('mouseenter',()=>v.play().catch(()=>{}));c.addEventListener('mouseleave',()=>v.pause());c.addEventListener('focus',()=>v.play().catch(()=>{}))});
 if(matchMedia('(hover: none)').matches)document.querySelectorAll('.card video').forEach(v=>{v.preload='metadata';v.autoplay=true;v.play().catch(()=>{})});
 $('mini').innerHTML=P.slice(4).map(p=>`<a class="${p.k}" href="projects.html#${p.id}"><h3><span class="nm">${esc(p.t)}</span> →</h3><p>${esc(p.brief)}</p></a>`).join('');
}

/* PROJECTS: detailed, one section per project */
if(page==='projects'){
 if($('jump'))$('jump').innerHTML=P.map(p=>`<a class="${p.k}" href="#${p.id}">${esc(p.t)}</a>`).join('');
 const pend=`<div class="v pj-draw"><svg viewBox="0 0 320 200" role="img" aria-label="Line drawing of a reaction-wheel inverted pendulum"><g fill="none" stroke="currentColor" stroke-width="1.4"><path d="M60 182 H260" /><path d="M150 182 L160 60 L170 182" /><circle cx="160" cy="60" r="34"/><circle cx="160" cy="60" r="26" stroke-dasharray="3 4"/><circle cx="160" cy="60" r="6"/><path d="M160 182 m-40 0 a40 40 0 0 1 8 -24" stroke-dasharray="2 4"/><path d="M196 60 a36 36 0 0 1 -8 24" /><path d="M186 86 l2 -6 l5 4"/></g><text x="214" y="56" font-size="10" fill="currentColor" font-family="ui-monospace,Menlo,monospace" letter-spacing="1.5">FLYWHEEL</text><text x="182" y="150" font-size="10" fill="currentColor" font-family="ui-monospace,Menlo,monospace" letter-spacing="1.5">PIVOT</text></svg></div><p class="cap">Drawing: reaction wheel on a pivoting frame; spinning the flywheel pushes the body back upright.</p>`;
 $('rail').innerHTML='<i class="rail-fill"></i>'+P.map((p,i)=>`<a class="${p.k}" href="#${p.id}" data-i="${i}"><b></b><span>${String(i+1).padStart(2,'0')} · ${esc(p.t)}</span></a>`).join('');
 $('plist').innerHTML=P.map((p,i)=>`<article class="pj pj2 ${p.k}" id="${p.id}">
  <div class="pj-media"><div class="pj-sticky">
   <p class="pj-idx"><span>${String(i+1).padStart(2,'0')}</span> / ${String(P.length).padStart(2,'0')}</p>
   ${p.vid||p.img?media(p):pend}
   <div class="tags">${p.tools.map(x=>`<span>${esc(x)}</span>`).join('')}</div>
   ${MORE[p.id]?`<p style="margin:18px 0 0">${moreBtn(p.id)}</p>`:''}
  </div></div>
  <div class="pj-text">
   <p class="meta">${p.ctx?esc(p.ctx)+' · ':''}<span class="keep">${esc(p.when)}</span></p>
   <h2><span class="nm">${esc(p.t)}</span>: ${esc(p.sub)}</h2>
   <p class="sum">${esc(p.sum)}</p>
   <dl><dt>My role</dt><dd>${esc(p.role)}</dd>${p.team?`<dt>Lab</dt><dd>${esc(p.team)}</dd>`:''}</dl>
   <p class="res">${esc(p.res)}</p>
   <div class="pj-steps">${list('Problem',p.problem)}${list('What I did',p.process)}${list('Results',p.outcome)}${list('Engineering insights &amp; next steps',p.lessons)}</div>
  </div>
 </article>`).join('');
 /* active project: rail, media emphasis, play only the visible video */
 const arts=[...document.querySelectorAll('.pj2')], links=[...document.querySelectorAll('#rail a')], fill=document.querySelector('.rail-fill');
 document.querySelectorAll('#plist video').forEach(v=>{v.removeAttribute('autoplay');v.pause();v.preload='none'});
 let act=-1;
 const upd=()=>{
  const mid=innerHeight*0.42;let k=0;
  arts.forEach((a,i)=>{if(a.getBoundingClientRect().top<=mid)k=i});
  if(k!==act){act=k;
   arts.forEach((a,i)=>a.classList.toggle('act',i===k));
   links.forEach((l,i)=>{l.classList.toggle('on',i===k);l.classList.toggle('done',i<k)});
   document.querySelectorAll('#plist video').forEach(v=>{const mine=arts[k].contains(v);if(mine){v.preload='auto';v.play().catch(()=>{})}else v.pause()});
  }
  if(fill&&links.length>1){const r=arts[k].getBoundingClientRect(),f=Math.min(1,Math.max(0,(mid-r.top)/Math.max(r.height,1)));
   const a0=links[0].offsetTop,aK=links[k].offsetTop,aN=links[Math.min(k+1,links.length-1)].offsetTop;
   fill.style.height=(aK-a0+(aN-aK)*f)+'px'}
 };
 addEventListener('scroll',()=>requestAnimationFrame(upd),{passive:true});addEventListener('resize',upd);upd();
}

/* ABOUT */
if(page==='about'){
 const F=[['Robot learning','Behaviour cloning from a scripted expert, then PPO fine-tuning (WorMa); a learned manager agent directing a multi-agent PPO team (Touchline).','c1'],['Data acquisition & testing','Load-cell pull rig at 80 Hz sweeping angle, hinge and substrate with five repeats per condition (CIRI); servo endurance and waterproofing tests; live IMU telemetry.','c2'],['Hardware & system integration','Jetson + dedicated MCUs, bus servos over UART, Arduino UNO Q with Zephyr, a KiCad IMU shield, 3D-printed mechanisms.','c3'],['Simulation & validation','MuJoCo digital twins with contact, buoyancy and deformable substrates, checked against measured forces and hardware runs.','c4']];
 if($('plist2'))$('plist2').innerHTML=P.map(p=>`<a class="${p.k}" href="projects.html#${p.id}"><h3><span class="nm">${esc(p.t)}</span> →</h3><p>${esc(p.brief)}</p></a>`).join('');
 $('flist').innerHTML=F.map(([h,p,c])=>`<div class="${c}"><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('');
 const X=[['Graduate Researcher, PREMA Lab (CREO), NYU Tandon','Sept 2026 – present','PI: Prof. Nana Obayashi. WorMa (MS project) and CIRI (RoboSoft 2027 submission).'],['Teaching Assistant, Measurement Systems Lab (ME-UY2511)','Oct 2026 – present','Build and run undergraduate experiments on sensing, instrumentation and data acquisition.'],['Robotics & Mechatronics Instructor, NYU K12 STEM','Summer 2026','Taught microcontroller fundamentals and automation to high-school students.'],['Software Engineering Intern, Bostonlogix','Aug – Dec 2023','Automated data migration pipelines in Python, SQL and MongoSH, cutting manual data handling by an estimated 60%.'],['M.S. Mechatronics & Robotics Engineering, NYU Tandon','Aug 2025 – May 2027','Robot Perception, Reinforcement Learning, State Estimation, Localization & Navigation, Kinematics & Dynamics, Advanced Mechatronics.'],['B.Tech. Computer Science (AI & Robotics), VIT','2021 – 2025','Machine Learning for Robotics, Robot Simulations, Embedded Systems.']];
 $('xlist').innerHTML=X.map(([h,w,p],i)=>`<div class="x c${i%9+1}"><div><h3>${esc(h)}</h3><div class="when">${esc(w)}</div></div><p>${esc(p)}</p></div>`).join('');
 const S=[['Control & estimation','State-space control, pole placement, LQR/LQG, Kalman/EKF/UKF, particle filters, sensor fusion'],['Robot learning & sim','PPO, imitation learning, PyTorch, Stable-Baselines3, Gymnasium, MuJoCo, CoppeliaSim, MATLAB/Simulink'],['Robotics & perception','ROS, SLAM, LiDAR, OpenCV, Intel RealSense, kinematics & dynamics'],['Data & testing','Sensor logging and synchronisation, load cells (HX711), IMU calibration and fusion, endurance and reliability testing'],['Hardware & embedded','Jetson Orin, Raspberry Pi, ESP32, STM32, Arduino, Dynamixel, IMUs, I2C/SPI/UART, AVR registers'],['Software & mechanical','Python, C++, C, MATLAB, Git, Linux, Docker, FastAPI, SolidWorks, Fusion 360, FDM 3D printing']];
 if($('slist'))$('slist').innerHTML=S.map(([h,p],i)=>`<li class="c${i%9+1}"><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('');
 const M=[['EnKF visual-inertial navigation','Ensemble Kalman filter for visual-inertial navigation with an Intel RealSense depth camera.'],['Manta-ray swimming robot','ESP32-WROVER with two servo-driven fins, MPU-6050 and GPS; WASD control over WebSocket and a live MJPEG camera stream.'],['Dronelivery quadcopter','S500 quadcopter flying autonomous GPS waypoints.'],['Holonomic person-follower','Three-wheeled omnidirectional robot: Arduino + Propeller + Jetson Nano with OpenCV tracking.']];
 $('mlist').innerHTML=M.map(([h,p],i)=>`<li class="c${(i+5)%9+1}"><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('');
}

/* DEMO VIDEOS */
if(page==='videos'){
 const V=P.filter(p=>p.vid||p.clip);
 $('vlist').innerHTML=V.map(p=>`<div class="vid ${p.k}"><div class="v"><video src="${esc(p.vid||p.clip)}" poster="${esc(p.poster||p.thumb)}" controls muted loop playsinline preload="metadata"></video></div><h3>${esc(p.t)}: ${esc(p.sub)}</h3><p>${esc(p.vcap||'')}</p><a class="more" href="projects.html#${p.id}">About this project →</a>${MORE[p.id]?` &nbsp; ${moreBtn(p.id,'more linkbtn')}`:''}</div>`).join('');
 $('dlist').innerHTML=P.filter(p=>MORE[p.id]).map(p=>`<li class="${p.k}"><h3><button type="button" class="linkbtn" data-more="${p.id}">${esc(p.t)}: ${MORE[p.id].length} more →</button></h3><p>${esc(p.brief)}</p></li>`).join('');
}

/* motion: reveal on scroll, flash the project you jumped to */
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!RM&&'IntersectionObserver' in window){
 const els=[...document.querySelectorAll('.pj,.card,.mini a,.look>div,.fit>div,.kw li,.x,.stats>div,.vid')];
 els.forEach(e=>e.classList.add('rv-in'));
 const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('seen');io.unobserve(en.target)}}),{rootMargin:'0px 0px -6% 0px'});
 els.forEach(e=>io.observe(e));
}
const hit=id=>{const el=document.getElementById(id);if(!el||!el.classList.contains('pj'))return;el.classList.add('seen');el.classList.remove('hit');void el.offsetWidth;el.classList.add('hit')};
if(page==='projects'){
 if(location.hash)setTimeout(()=>hit(location.hash.slice(1)),400);
 window.addEventListener('hashchange',()=>setTimeout(()=>hit(location.hash.slice(1)),350));
}
}
