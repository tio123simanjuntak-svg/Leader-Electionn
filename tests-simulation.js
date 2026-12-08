// Deterministic smoke tests for the three LEARN simulation builders.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const rootDir = path.resolve(__dirname);
const source = fs.readFileSync(path.join(rootDir, 'script.js'), 'utf8');
const start = source.indexOf('// ---------- BULLY: ELECTION');
const end = source.indexOf('// ---------- NODE PULSE ----------');
if (start < 0 || end < 0) throw new Error('Simulation builder section not found');
const builders = source.slice(start, end);

function runCase({ algorithm, nodeCount=5, dead=[], leader=null, split=false }) {
  const context = {
    simulationSteps: [], nodes: [], leader, raftTerm: 1, messageCount: 0, heartbeatCount: 0,
    simulationSpeed: 700, raftSplitVoteControl: { checked: split },
    renderNodes() {}, updateStats() {}, showMessage() {},
    setNodeState(node, state) { if (node) node.state = state; },
  };
  context.getAliveNodes = () => context.nodes.filter(n => n.alive);
  context.getNode = id => context.nodes.find(n => n.id === id);
  context.selectElectionInitiator = alive => alive.find(n => n.id !== context.leader) || alive[0] || null;
  context.nodes = Array.from({length:nodeCount}, (_,i) => ({
    id:i+1, alive:!dead.includes(i+1), state:dead.includes(i+1)?'Down':(i+1===leader?'Leader':'Follower'),
    currentTerm:1, votedFor:null, vote:null, lastLogTerm:0, lastLogIndex:0
  }));
  context.addMessageStep = (from,to,type,detail='') => {
    context.simulationSteps.push({message:detail || `${type} ${from}->${to}`, action:()=>{
      if (type==='AppendEntries' || type==='HEARTBEAT') context.heartbeatCount++;
      else context.messageCount++;
    }});
  };
  vm.createContext(context);
  vm.runInContext(builders, context);
  const alive = context.getAliveNodes().sort((a,b)=>a.id-b.id);
  if (algorithm==='bully') context.buildBullySteps(alive);
  if (algorithm==='ring') context.buildRingSteps(alive);
  if (algorithm==='raft') context.buildRaftSteps(alive);
  for (const step of context.simulationSteps) if (step.action) step.action();
  return {
    leader: context.leader,
    messages: context.messageCount,
    heartbeat: context.heartbeatCount,
    term: context.raftTerm,
    steps: context.simulationSteps.map(s=>typeof s.message==='function'?s.message():s.message)
  };
}

const bully = runCase({algorithm:'bully',nodeCount:5,dead:[5],leader:null});
if (bully.leader !== 4) throw new Error(`Bully expected N4, got ${bully.leader}`);
const ring = runCase({algorithm:'ring',nodeCount:6,dead:[6],leader:null});
if (ring.leader !== 5) throw new Error(`Ring expected N5, got ${ring.leader}`);
if (!ring.steps.some(s=>s.includes('[1, 2, 3, 4, 5]'))) throw new Error('Ring ID list is not circulated and reported correctly');
const bullyRecovery = runCase({algorithm:'bully',nodeCount:5,dead:[],leader:4});
if (bullyRecovery.leader !== 5) throw new Error('Recovered highest-ID Bully process should win after a new election');
const ringRecovery = runCase({algorithm:'ring',nodeCount:6,dead:[],leader:5});
if (ringRecovery.leader !== 6) throw new Error('Recovered/new Ring member should join the next ring election');
const raft = runCase({algorithm:'raft',nodeCount:5,dead:[],leader:5});
if (raft.leader !== 1) { console.log('RAFT DEBUG', raft); throw new Error(`Raft candidate should win by majority independent of max ID; got ${raft.leader}`); }
if (raft.term !== 2) throw new Error(`Raft term should advance to 2; got ${raft.term}`);
if (raft.heartbeat !== 4) throw new Error(`Expected 4 separate heartbeats, got ${raft.heartbeat}`);
const raftNoMajority = runCase({algorithm:'raft',nodeCount:5,dead:[3,4,5],leader:5});
if (raftNoMajority.leader !== null) throw new Error('Raft must not elect without majority');
const split = runCase({algorithm:'raft',nodeCount:5,dead:[],leader:5,split:true});
if (split.leader !== null) throw new Error('Split vote must not create a leader');
console.log(JSON.stringify({bully:{leader:bully.leader,messages:bully.messages},bullyRecovery:{leader:bullyRecovery.leader},ring:{leader:ring.leader,messages:ring.messages},ringRecovery:{leader:ringRecovery.leader},raft:{leader:raft.leader,term:raft.term,voteMessages:raft.messages,heartbeats:raft.heartbeat},raftNoMajority:{leader:raftNoMajority.leader},splitVote:{leader:split.leader}},null,2));
