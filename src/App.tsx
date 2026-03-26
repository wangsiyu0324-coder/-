/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion, Reorder, AnimatePresence } from 'motion/react';
import { 
  Map as MapIcon, 
  Plus, 
  Trash2, 
  GripVertical, 
  Play, 
  MessageSquare, 
  Repeat, 
  Navigation,
  ChevronRight,
  Hand,
  User,
  Settings2,
  History,
  ArrowLeft,
  CheckCircle2,
  Maximize2,
  SkipBack,
  SkipForward,
  Pause,
  Zap,
  X,
  MessageSquarePlus,
  Clock
} from 'lucide-react';

// --- Types ---

type ModuleType = 'fixed' | 'free' | 'move';

interface Action {
  id: string;
  name: string;
  icon?: React.ReactNode;
  image: string;
}

interface Step {
  id: string;
  type: ModuleType;
  title: string;
  description: string;
  startPointId?: string;
  endPointId?: string;
  pointId?: string; // Keeping for backward compatibility if needed, but will use endPointId
  content?: string;
  actions?: string[];
}

interface Point {
  id: string;
  x: number;
  y: number;
  rotation: number; // in degrees
  label: string;
}

// --- Constants ---

const AVAILABLE_ACTIONS: Action[] = [
  { id: 'heart', name: '单手比心', image: 'https://images.unsplash.com/photo-1546776310-eef45dd6d63c?auto=format&fit=crop&q=80&w=400' },
  { id: 'wave', name: '挥手致意', image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&q=80&w=400' },
  { id: 'nod', name: '点头欢迎', image: 'https://images.unsplash.com/photo-1531746790731-6c087fecd05a?auto=format&fit=crop&q=80&w=400' },
  { id: 'bow', name: '鞠躬行礼', image: 'https://images.unsplash.com/photo-1589254065878-42c9da997008?auto=format&fit=crop&q=80&w=400' },
  { id: 'point', name: '指引方向', image: 'https://images.unsplash.com/photo-1535378917042-10a22c95931a?auto=format&fit=crop&q=80&w=400' },
  { id: 'clap', name: '鼓掌欢迎', image: 'https://images.unsplash.com/photo-1561144443-f559f0170700?auto=format&fit=crop&q=80&w=400' },
  { id: 'think', name: '思考动作', image: 'https://images.unsplash.com/photo-1507146153580-69a1fe6d8aa1?auto=format&fit=crop&q=80&w=400' },
  { id: 'dance', name: '展示舞步', image: 'https://images.unsplash.com/photo-1527430253228-e90371c0a1f9?auto=format&fit=crop&q=80&w=400' },
];

const INITIAL_POINTS: Point[] = [
  { id: '1', x: 250, y: 480, rotation: 90, label: '接待台' },
  { id: '2', x: 250, y: 180, rotation: 45, label: '展示区A' },
  { id: '3', x: 500, y: 180, rotation: 0, label: '展示区B' },
  { id: '4', x: 750, y: 180, rotation: -45, label: '会议室1' },
  { id: '5', x: 750, y: 480, rotation: -90, label: '会议室2' },
  { id: '6', x: 500, y: 480, rotation: -135, label: '休息区' },
  { id: '7', x: 350, y: 480, rotation: 180, label: '茶水间' },
  { id: '8', x: 180, y: 330, rotation: 135, label: '电梯口' },
  { id: '9', x: 100, y: 500, rotation: 90, label: '洗手间' },
  { id: '10', x: 100, y: 100, rotation: 60, label: '安全出口' },
];

const SAMPLE_MAPS = [
  "总部大堂 SLAM 地图",
  "研发中心 2F 导航图",
  "深圳实验室 全景图",
  "北京分公司 办公区地图",
  "上海展厅 动态地图"
];

const SAMPLE_KBS = [
  "小鹏汽车产品百科",
  "企业文化与价值观",
  "接待流程与规范",
  "常见问题 FAQ",
  "技术规格说明书"
];

// --- Components ---

interface NavPointProps {
  point: Point;
  isSelected: boolean;
  isInitial: boolean;
  onClick: () => void;
}

const NavPoint: React.FC<NavPointProps> = ({ point, isSelected, isInitial, onClick }) => {
  const color = isInitial ? '#FF8C00' : '#3B82F6';
  
  return (
    <g className="cursor-pointer group" onClick={onClick}>
      {/* Label */}
      <text 
        x={point.x} 
        y={point.y + 42} 
        textAnchor="middle" 
        fontSize="12" 
        fill="#1E293B"
        fontWeight="600"
        className="pointer-events-none drop-shadow-sm"
      >
        {point.label}
      </text>

      {/* Shadow/Glow */}
      <circle cx={point.x} cy={point.y} r={isSelected ? 32 : 20} fill="white" fillOpacity="0.8" filter="blur(6px)" />

      {isSelected ? (
        // Selected Dial Style (Figure 3)
        <g transform={`translate(${point.x}, ${point.y})`}>
          {/* Outer Ring */}
          <circle r="28" fill="white" stroke="#E2E8F0" strokeWidth="1" />
          <circle r="24" fill={color} className="shadow-inner" />
          
          {/* Ticks */}
          {[...Array(36)].map((_, i) => (
            <line
              key={i}
              x1="0" y1="-24" x2="0" y2={i % 9 === 0 ? -16 : -20}
              stroke="rgba(255,255,255,0.6)"
              strokeWidth={i % 9 === 0 ? "1.5" : "0.5"}
              transform={`rotate(${i * 10})`}
            />
          ))}
          
          {/* Degree Markers */}
          <text y="-32" textAnchor="middle" fontSize="8" fill="#64748B" fontWeight="bold">0°</text>
          <text x="32" y="3" textAnchor="middle" fontSize="8" fill="#64748B" fontWeight="bold">90°</text>
          
          {/* Orientation Indicator */}
          <motion.g 
            animate={{ rotate: point.rotation }}
            transition={{ type: "spring", stiffness: 100 }}
          >
            {/* Directional Arrow */}
            <path
              d="M-6,0 L0,-28 L6,0 Z"
              fill="#10B981"
              stroke="white"
              strokeWidth="1"
            />
            {/* Center Core */}
            <circle r="10" fill="white" stroke={color} strokeWidth="2" />
            <circle r="4" fill={color} />
          </motion.g>
        </g>
      ) : (
        // Normal Style (Figure 1)
        <g transform={`translate(${point.x}, ${point.y})`}>
          <circle r="16" fill={color} stroke="white" strokeWidth="2" className="shadow-md" />
          {/* White Arrow inside */}
          <path
            d="M-5,3 L0,-5 L5,3 Z"
            fill="white"
            transform={`rotate(${point.rotation})`}
          />
        </g>
      )}
    </g>
  );
};

export default function App() {
  const [steps, setSteps] = useState<Step[]>([
    { id: 's1', type: 'move', title: '移动位置', description: '导览开始：从充电桩移动到接待台', startPointId: '8', endPointId: '1' },
    { id: 's2', type: 'fixed', title: '固定内容讲解', description: '欢迎致辞：自我介绍并欢迎访客来到体验中心', content: '尊敬的各位来宾，各位朋友，大家好！欢迎来到小鹏汽车AI出行体验中心，我是今天的讲解员Iron。', actions: ['wave'] },
  ]);

  const [selectedPointId, setSelectedPointId] = useState<string | null>(null);
  const [activeStepId, setActiveStepId] = useState<string | null>('s1');
  const [pickingMode, setPickingMode] = useState<'start' | 'end'>('end');
  const [zoom, setZoom] = useState(1);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [actionStepId, setActionStepId] = useState<string | null>(null);
  const [tempSelectedActionId, setTempSelectedActionId] = useState<string | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(3); // Default to 4th step (index 3)
  const [selectedMap, setSelectedMap] = useState<string | null>(null);
  const [isMapDropdownOpen, setIsMapDropdownOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState('导览');
  const [prompt, setPrompt] = useState('【身份】你是Iron,一名专业的前台接待员,负责接待来访客户,提供专业的咨询和引导服务。你需要始终保持热情、礼貌,并能准确回答关于公司产品和布局的问题。');
  const [selectedKB, setSelectedKB] = useState<string | null>(null);
  const [isKBDropdownOpen, setIsKBDropdownOpen] = useState(false);

  const handlePointClick = (pointId: string) => {
    const point = INITIAL_POINTS.find(p => p.id === pointId);
    if (!point) return;

    setSelectedPointId(pointId);
    
    // Linkage: Fill content into the active step
    if (activeStepId) {
      const activeStep = steps.find(s => s.id === activeStepId);
      if (activeStep && activeStep.type === 'move') {
        const updates: Partial<Step> = {};
        if (pickingMode === 'start') {
          updates.startPointId = pointId;
        } else {
          updates.endPointId = pointId;
          // Auto-generate description if it's empty or looks default
          if (!activeStep.description || activeStep.description.includes('前往')) {
            updates.description = `前往 ${point.label} 进行讲解`;
          }
        }
        updateStep(activeStepId, updates);
      }
    }
  };

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.2, 3));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.2, 0.5));
  const handleResetView = () => {
    setZoom(1);
    // Note: Resetting drag position requires a ref or key change, 
    // but for now, we'll just reset zoom.
  };

  const addStep = (type: ModuleType) => {
    // Logic for continuity: new start = last end
    const lastMoveStep = [...steps].reverse().find(s => s.type === 'move');
    const defaultStart = lastMoveStep?.endPointId || '1';
    const defaultEnd = INITIAL_POINTS.find(p => p.id !== defaultStart)?.id || '2';

    const newStep: Step = {
      id: `s${Date.now()}`,
      type,
      title: type === 'fixed' ? '固定内容讲解' : type === 'free' ? '自由对话' : '移动位置',
      description: '',
      startPointId: type === 'move' ? defaultStart : undefined,
      endPointId: type === 'move' ? defaultEnd : undefined,
      content: type === 'fixed' ? '' : undefined,
      actions: [],
    };
    setSteps([...steps, newStep]);
    setActiveStepId(newStep.id);
  };

  const removeStep = (id: string) => {
    setSteps(steps.filter(s => s.id !== id));
    if (activeStepId === id) setActiveStepId(null);
  };

  const openActionModal = (stepId: string) => {
    setActionStepId(stepId);
    setTempSelectedActionId(null);
    setIsActionModalOpen(true);
  };

  const confirmInsertAction = () => {
    if (actionStepId && tempSelectedActionId) {
      const step = steps.find(s => s.id === actionStepId);
      if (step) {
        const currentActions = step.actions || [];
        if (!currentActions.includes(tempSelectedActionId)) {
          updateStep(actionStepId, { actions: [...currentActions, tempSelectedActionId] });
        }
      }
    }
    setIsActionModalOpen(false);
  };

  const updateStep = (id: string, updates: Partial<Step>) => {
    setSteps(steps.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  return (
    <div className="flex flex-col h-screen bg-[#F4F7F9] text-[#333] font-sans overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-3 bg-white border-b border-[#E5E9F0] z-30">
        <div className="flex items-center gap-4">
          <img src="https://www.xpeng.com/favicon.ico" className="w-6 h-6" alt="Logo" />
          <h1 className="text-lg font-bold bg-gradient-to-r from-[#1E293B] to-[#3B82F6] bg-clip-text text-transparent">机器人应用编排</h1>
        </div>
        
        {/* Progress Stepper */}
        <div className="flex items-center gap-8">
          <StepIndicator 
            label="编辑基础信息" 
            status={currentStepIndex > 0 ? 'done' : currentStepIndex === 0 ? 'active' : 'todo'} 
            onClick={() => setCurrentStepIndex(0)}
          />
          <div className={`w-12 h-[2px] ${currentStepIndex > 0 ? 'bg-[#3B82F6]' : 'bg-[#E2E8F0]'}`} />
          <StepIndicator 
            label="身份设定" 
            status={currentStepIndex > 1 ? 'done' : currentStepIndex === 1 ? 'active' : 'todo'} 
            onClick={() => setCurrentStepIndex(1)}
          />
          <div className={`w-12 h-[2px] ${currentStepIndex > 1 ? 'bg-[#3B82F6]' : 'bg-[#E2E8F0]'}`} />
          <StepIndicator 
            label="关联资源" 
            status={currentStepIndex > 2 ? 'done' : currentStepIndex === 2 ? 'active' : 'todo'} 
            onClick={() => setCurrentStepIndex(2)}
          />
          <div className={`w-12 h-[2px] ${currentStepIndex > 2 ? 'bg-[#3B82F6]' : 'bg-[#E2E8F0]'}`} />
          <StepIndicator 
            label="编辑任务书" 
            status={currentStepIndex === 3 ? 'active' : currentStepIndex > 3 ? 'done' : 'todo'} 
            onClick={() => setCurrentStepIndex(3)}
          />
        </div>

        <div className="flex items-center gap-2">
          <div className="flex bg-[#F0F2F5] rounded-lg p-1">
            <button className="px-4 py-1.5 text-xs font-medium bg-white rounded-md shadow-sm">自然语言</button>
            <button className="px-4 py-1.5 text-xs font-medium text-[#666]">代码预览</button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      {currentStepIndex === 3 ? (
        <div className="flex flex-1 overflow-hidden">
        
        {/* Left: Map Section */}
        <aside className="w-[320px] bg-white border-r border-[#E5E9F0] flex flex-col shadow-sm z-20">
          <div className="p-4 border-b border-[#F0F2F5] flex items-center justify-between">
            <h2 className="font-bold flex items-center gap-2 text-sm text-[#1E293B]">
              <MapIcon className="w-4 h-4 text-[#3B82F6]" />
              地图点位
            </h2>
            <span className="text-[10px] bg-[#EBF5FF] text-[#3B82F6] px-2 py-0.5 rounded-full">已加载 SLAM 地图</span>
          </div>
          
          <div className="flex-1 relative bg-[#F1F5F9] overflow-hidden flex items-center justify-center">
            {/* SLAM Map Visual Container */}
            <motion.div 
              className="relative aspect-[1000/625] w-full max-h-full origin-center cursor-grab active:cursor-grabbing"
              drag
              dragConstraints={{ left: -500, right: 500, top: -300, bottom: 300 }}
              dragElastic={0.1}
              animate={{ scale: zoom }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              <img 
                src="https://i.postimg.cc/q7t28Z2p/20260326-101155.jpg" 
                alt="SLAM Map"
                className="absolute inset-0 w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
              
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1000 625">
                {/* Trajectory Line */}
                <motion.path
                  d={steps
                    .filter(s => s.type === 'move' && s.startPointId && s.endPointId)
                    .map((s) => {
                      const start = INITIAL_POINTS.find(p => p.id === s.startPointId);
                      const end = INITIAL_POINTS.find(p => p.id === s.endPointId);
                      return `M${start?.x},${start?.y} L${end?.x},${end?.y}`;
                    })
                    .join(' ')}
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth="3"
                  strokeDasharray="8,8"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                />

                {/* Reachable Points */}
                {INITIAL_POINTS.map((point) => (
                  <NavPoint 
                    key={point.id}
                    point={point}
                    isSelected={selectedPointId === point.id}
                    isInitial={point.id === '1'}
                    onClick={() => handlePointClick(point.id)}
                  />
                ))}
              </svg>
            </motion.div>

            {/* Map Controls - Top Right (Undo/Redo) */}
            <div className="absolute top-4 right-4 flex gap-1 bg-[#4A4A4A]/80 backdrop-blur-sm p-1 rounded-lg">
              <button className="p-1.5 text-white hover:bg-white/20 rounded transition-colors">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 14L4 9l5-5"/><path d="M20 20v-7a4 4 0 00-4-4H4"/></svg>
              </button>
              <button className="p-1.5 text-white hover:bg-white/20 rounded transition-colors">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 14l5-5-5-5"/><path d="M4 20v-7a4 4 0 014-4h12"/></svg>
              </button>
            </div>

            {/* Map Controls - Bottom Right (Zoom) */}
            <div className="absolute bottom-4 right-4 flex flex-col gap-1 bg-[#4A4A4A]/80 backdrop-blur-sm p-1 rounded-lg z-10">
              <button 
                onClick={handleZoomIn}
                className="p-1.5 text-white hover:bg-white/20 rounded transition-colors"
                title="放大"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
              </button>
              <button 
                onClick={handleZoomOut}
                className="p-1.5 text-white hover:bg-white/20 rounded transition-colors"
                title="缩小"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
              </button>
            </div>
          </div>

          <div className="p-4 bg-white border-t border-[#F0F2F5]">
            <div className="text-xs text-[#999] mb-2">当前选择点位信息</div>
            {selectedPointId ? (
              <div className="bg-[#F8FAFC] p-3 rounded-lg border border-[#E2E8F0]">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-sm">可达点 #{selectedPointId}</span>
                  <span className="text-[10px] text-[#666]">X: 124.5 Y: 89.2</span>
                </div>
                <div className="text-[10px] text-[#999]">朝向角: {INITIAL_POINTS.find(p => p.id === selectedPointId)?.rotation}°</div>
              </div>
            ) : (
              <div className="text-xs text-[#CCC] italic py-4 text-center">在地图上选择一个点位</div>
            )}
          </div>
        </aside>

        {/* Middle: Orchestration Area */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Module Selector Bar */}
          <div className="p-6 flex gap-4 border-b border-[#E5E9F0] bg-white">
            <button 
              onClick={() => addStep('fixed')}
              className="flex-1 flex flex-col items-center gap-2 p-4 rounded-xl border border-[#E5E9F0] hover:border-[#3B82F6] hover:bg-[#F0F7FF] transition-all group"
            >
              <div className="w-10 h-10 rounded-full bg-blue-50 text-[#3B82F6] flex items-center justify-center group-hover:scale-110 transition-transform">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div className="text-center">
                <div className="text-sm font-bold">固定内容讲解</div>
                <div className="text-[10px] text-[#94A3B8]">机器人按文案播报</div>
              </div>
            </button>
            <button 
              onClick={() => addStep('free')}
              className="flex-1 flex flex-col items-center gap-2 p-4 rounded-xl border border-[#E5E9F0] hover:border-[#A855F7] hover:bg-[#F5F3FF] transition-all group"
            >
              <div className="w-10 h-10 rounded-full bg-purple-50 text-[#A855F7] flex items-center justify-center group-hover:scale-110 transition-transform">
                <Repeat className="w-5 h-5" />
              </div>
              <div className="text-center">
                <div className="text-sm font-bold">自由对话</div>
                <div className="text-[10px] text-[#94A3B8]">基于知识库智能回复</div>
              </div>
            </button>
            <button 
              onClick={() => addStep('move')}
              className="flex-1 flex flex-col items-center gap-2 p-4 rounded-xl border border-[#E5E9F0] hover:border-[#10B981] hover:bg-[#F0FDF4] transition-all group"
            >
              <div className="w-10 h-10 rounded-full bg-green-50 text-[#10B981] flex items-center justify-center group-hover:scale-110 transition-transform">
                <Navigation className="w-5 h-5" />
              </div>
              <div className="text-center">
                <div className="text-sm font-bold">移动位置</div>
                <div className="text-[10px] text-[#94A3B8]">控制机器人移动点位</div>
              </div>
            </button>
          </div>

          {/* Steps Canvas */}
          <div className="flex-1 overflow-y-auto px-8 py-8 bg-[#F8FAFC]">
            {steps.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-60">
                <div className="w-20 h-20 rounded-3xl bg-white border-2 border-dashed border-[#CBD5E1] flex items-center justify-center">
                  <Plus className="w-8 h-8 text-[#94A3B8]" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#1E293B]">开始编排你的机器人应用</h3>
                  <p className="text-sm text-[#64748B]">点击上方模块，为机器人添加任务步骤</p>
                </div>
              </div>
            ) : (
              <Reorder.Group axis="y" values={steps} onReorder={setSteps} className="space-y-6 max-w-3xl mx-auto">
                <AnimatePresence>
                  {steps.map((step, index) => (
                    <Reorder.Item 
                      key={step.id} 
                      value={step}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      onClick={() => setActiveStepId(step.id)}
                      className={`bg-white rounded-2xl border transition-all group overflow-hidden ${
                        activeStepId === step.id ? 'ring-2 ring-[#3B82F6] border-[#3B82F6] shadow-lg' : 'border-[#E5E9F0] shadow-sm hover:shadow-md'
                      }`}
                    >
                      <div className="flex">
                        {/* Drag Handle */}
                        <div className="w-12 bg-[#F1F5F9] flex flex-col items-center py-6 border-r border-[#E2E8F0] cursor-grab active:cursor-grabbing group-hover:bg-[#E2E8F0] transition-colors">
                          <GripVertical className="w-4 h-4 text-[#94A3B8]" />
                          <div className="mt-3 w-6 h-6 rounded-full bg-white border border-[#CBD5E1] flex items-center justify-center text-[10px] font-bold text-[#64748B]">
                            {index + 1}
                          </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 p-6">
                          <div className="flex justify-between items-start mb-6">
                            <div className="flex items-center gap-3">
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                                step.type === 'fixed' ? 'bg-blue-50 text-[#3B82F6]' : 
                                step.type === 'free' ? 'bg-purple-50 text-[#A855F7]' : 
                                'bg-green-50 text-[#10B981]'
                              }`}>
                                {step.type === 'fixed' ? <MessageSquare className="w-5 h-5" /> : 
                                 step.type === 'free' ? <Repeat className="w-5 h-5" /> : 
                                 <Navigation className="w-5 h-5" />}
                              </div>
                              <div>
                                <h3 className="font-bold text-[#1E293B]">{step.title}</h3>
                                <p className="text-[10px] text-[#94A3B8] uppercase tracking-wider font-medium">
                                  {step.type === 'fixed' ? 'Voice Content' : 
                                   step.type === 'free' ? 'AI Dialogue' : 
                                   'Robot Navigation'}
                                </p>
                              </div>
                            </div>
                            <button 
                              onClick={() => removeStep(step.id)}
                              className="p-2 text-[#94A3B8] hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="space-y-5">
                            {/* Description Input */}
                            <div className="space-y-1.5">
                              <div className="flex justify-between">
                                <label className="text-xs font-bold text-[#475569]">环节描述</label>
                                <span className="text-[10px] text-[#94A3B8]">{step.description.length}/200</span>
                              </div>
                              <input 
                                type="text" 
                                value={step.description}
                                onChange={(e) => updateStep(step.id, { description: e.target.value })}
                                placeholder="例如：欢迎词、引导至A点..."
                                className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/10 focus:border-[#3B82F6] transition-all"
                              />
                            </div>

                            {/* Conditional Fields */}
                            {step.type === 'move' && (
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                  <div className="flex justify-between items-center">
                                    <label className="text-xs font-bold text-[#475569]">起点</label>
                                    <button 
                                      onClick={(e) => { e.stopPropagation(); setPickingMode('start'); }}
                                      className={`text-[10px] px-1.5 py-0.5 rounded ${pickingMode === 'start' ? 'bg-[#3B82F6] text-white' : 'bg-[#F1F5F9] text-[#64748B]'}`}
                                    >
                                      地图选取
                                    </button>
                                  </div>
                                  <select 
                                    value={step.startPointId}
                                    onChange={(e) => updateStep(step.id, { startPointId: e.target.value })}
                                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/10 focus:border-[#3B82F6] transition-all appearance-none cursor-pointer"
                                  >
                                    {INITIAL_POINTS.map(p => (
                                      <option key={p.id} value={p.id}>#{p.id} {p.label}</option>
                                    ))}
                                  </select>
                                </div>
                                <div className="space-y-1.5">
                                  <div className="flex justify-between items-center">
                                    <label className="text-xs font-bold text-[#475569]">终点</label>
                                    <button 
                                      onClick={(e) => { e.stopPropagation(); setPickingMode('end'); }}
                                      className={`text-[10px] px-1.5 py-0.5 rounded ${pickingMode === 'end' ? 'bg-[#3B82F6] text-white' : 'bg-[#F1F5F9] text-[#64748B]'}`}
                                    >
                                      地图选取
                                    </button>
                                  </div>
                                  <select 
                                    value={step.endPointId}
                                    onChange={(e) => updateStep(step.id, { endPointId: e.target.value })}
                                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/10 focus:border-[#3B82F6] transition-all appearance-none cursor-pointer"
                                  >
                                    {INITIAL_POINTS.map(p => (
                                      <option key={p.id} value={p.id}>#{p.id} {p.label}</option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                            )}

                            {step.type === 'fixed' && (
                              <div className="space-y-3">
                                <div className="space-y-1.5">
                                  <label className="text-xs font-bold text-[#475569]">播报文案</label>
                                  <div className="relative group/textarea">
                                    <textarea 
                                      value={step.content}
                                      onChange={(e) => updateStep(step.id, { content: e.target.value })}
                                      placeholder="输入机器人需要播报的内容..."
                                      className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm min-h-[120px] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/10 focus:border-[#3B82F6] transition-all resize-none"
                                    />
                                    
                                    {/* Action Tags Overlay */}
                                    <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
                                      {step.actions?.map(actionId => {
                                        const action = AVAILABLE_ACTIONS.find(a => a.id === actionId);
                                        return (
                                          <motion.span 
                                            layoutId={`${step.id}-${actionId}`}
                                            key={actionId} 
                                            className="inline-flex items-center gap-1.5 bg-white text-[#3B82F6] text-[10px] font-bold px-2.5 py-1 rounded-lg border border-[#3B82F6]/20 shadow-sm"
                                          >
                                            <Zap className="w-3 h-3" />
                                            {action?.name}
                                            <button 
                                              onClick={() => updateStep(step.id, { actions: step.actions?.filter(a => a !== actionId) })}
                                              className="ml-1 text-[#94A3B8] hover:text-red-500 transition-colors"
                                            >
                                              <X className="w-3 h-3" />
                                            </button>
                                          </motion.span>
                                        );
                                      })}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex gap-2">
                                  <button 
                                    onClick={() => openActionModal(step.id)}
                                    className="flex-1 flex items-center justify-center gap-2 text-xs font-bold text-[#3B82F6] bg-[#EFF6FF] py-2.5 rounded-xl hover:bg-[#DBEAFE] transition-all border border-[#3B82F6]/10"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                    插入动作
                                  </button>
                                  <button className="flex-1 flex items-center justify-center gap-2 text-xs font-bold text-[#64748B] bg-[#F1F5F9] py-2.5 rounded-xl hover:bg-[#E2E8F0] transition-all border border-[#E2E8F0]">
                                    <MessageSquarePlus className="w-3.5 h-3.5" />
                                    插入对话
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </Reorder.Item>
                  ))}
                </AnimatePresence>
              </Reorder.Group>
            )}
          </div>

          {/* Bottom Actions */}
          <div className="p-6 bg-white border-t border-[#E5E9F0] flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              自动保存于 12:30:45
            </div>
            <div className="flex items-center gap-3">
              <button className="px-6 py-2.5 text-sm font-medium text-[#64748B] hover:bg-[#F8FAFC] rounded-xl transition-all">保存草稿</button>
              <button className="px-8 py-2.5 text-sm font-bold text-white bg-[#3B82F6] rounded-xl shadow-lg shadow-[#3B82F6]/20 hover:bg-[#2563EB] transition-all transform active:scale-95">发布任务</button>
            </div>
          </div>
        </main>

        {/* Right: Preview Section */}
        <aside className="w-[320px] bg-white border-l border-[#E5E9F0] flex flex-col z-20">
          <div className="p-4 border-b border-[#F0F2F5] flex items-center justify-between bg-white">
            <h2 className="font-bold flex items-center gap-2 text-sm text-[#1E293B]">
              <Play className="w-4 h-4 text-[#3B82F6]" />
              实时仿真预览
            </h2>
            <div className="flex gap-1">
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">
            {/* Mini Trajectory Map */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold text-[#94A3B8] uppercase tracking-wider">轨迹概览</span>
                <button 
                  onClick={() => setIsPreviewModalOpen(true)}
                  className="text-[10px] text-[#3B82F6] font-medium hover:underline focus:outline-none"
                >
                  查看大图
                </button>
              </div>
              <div className="aspect-[1000/625] bg-[#F1F5F9] rounded-xl border border-[#E2E8F0] relative overflow-hidden group shadow-inner">
                {/* Map Image Background */}
                <img 
                  src="https://i.postimg.cc/q7t28Z2p/20260326-101155.jpg" 
                  alt="Preview Map"
                  className="absolute inset-0 w-full h-full object-cover opacity-60"
                  referrerPolicy="no-referrer"
                />
                
                {/* Dynamic Trajectory Overlay */}
                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1000 625">
                  {/* Background Path (Static) */}
                  <path 
                    d={steps
                      .filter(s => s.type === 'move' && s.startPointId && s.endPointId)
                      .map((s) => {
                        const start = INITIAL_POINTS.find(p => p.id === s.startPointId);
                        const end = INITIAL_POINTS.find(p => p.id === s.endPointId);
                        return `M${start?.x},${start?.y} L${end?.x},${end?.y}`;
                      })
                      .join(' ')}
                    fill="none" 
                    stroke="#CBD5E1" 
                    strokeWidth="4" 
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  
                  {/* Animated Sequence Path */}
                  <motion.path 
                    d={steps
                      .filter(s => s.type === 'move' && s.startPointId && s.endPointId)
                      .map((s) => {
                        const start = INITIAL_POINTS.find(p => p.id === s.startPointId);
                        const end = INITIAL_POINTS.find(p => p.id === s.endPointId);
                        return `M${start?.x},${start?.y} L${end?.x},${end?.y}`;
                      })
                      .join(' ')}
                    fill="none" 
                    stroke="#3B82F6" 
                    strokeWidth="4" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                    strokeDasharray="10 5"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: isPlaying ? 1 : 0 }}
                    transition={{ duration: 4, repeat: isPlaying ? Infinity : 0, ease: "easeInOut" }}
                  />

                  {/* Sequential Points */}
                  {steps.filter(s => s.type === 'move' && s.startPointId && s.endPointId).map((s, idx) => {
                    const start = INITIAL_POINTS.find(point => point.id === s.startPointId);
                    const end = INITIAL_POINTS.find(point => point.id === s.endPointId);
                    if (!start || !end) return null;
                    return (
                      <g key={`${s.id}-${idx}`}>
                        {/* Start Point */}
                        <circle cx={start.x} cy={start.y} r="8" fill="#94A3B8" className="shadow-sm" />
                        <text x={start.x} y={start.y - 12} textAnchor="middle" fontSize="8" fontWeight="bold" fill="#64748B">S{idx + 1}</text>
                        
                        {/* End Point */}
                        <circle cx={end.x} cy={end.y} r="12" fill="#3B82F6" className="shadow-sm" />
                        <text x={end.x} y={end.y + 4} textAnchor="middle" fontSize="10" fontWeight="bold" fill="white">{idx + 1}</text>
                        {/* Point Label */}
                        <text x={end.x} y={end.y - 18} textAnchor="middle" fontSize="10" fontWeight="500" fill="#1E293B" className="bg-white/80 px-1">{end.label}</text>
                      </g>
                    );
                  })}
                  
                  {/* Robot Simulation Icon */}
                  {steps.filter(s => s.type === 'move' && s.startPointId && s.endPointId).length > 0 && (
                    <motion.g
                      initial={{ offsetDistance: "0%" }}
                      animate={{ offsetDistance: isPlaying ? "100%" : "0%" }}
                      transition={{ duration: 8, repeat: isPlaying ? Infinity : 0, ease: "linear" }}
                      style={{
                        offsetPath: `path("${steps
                          .filter(s => s.type === 'move' && s.startPointId && s.endPointId)
                          .map((s) => {
                            const start = INITIAL_POINTS.find(p => p.id === s.startPointId);
                            const end = INITIAL_POINTS.find(p => p.id === s.endPointId);
                            return `M${start?.x},${start?.y} L${end?.x},${end?.y}`;
                          })
                          .join(' ')}")`,
                        offsetRotate: "auto"
                      }}
                    >
                      {/* Robot Body */}
                      <circle r="15" fill="#10B981" stroke="white" strokeWidth="3" className="shadow-lg" />
                      {/* Digital Face */}
                      <rect x="-6" y="-4" width="12" height="8" rx="2" fill="#064E3B" />
                      <motion.rect 
                        x="-4" y="-2" width="8" height="4" rx="1" fill="#34D399"
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      />
                    </motion.g>
                  )}
                </svg>
                <div className="absolute inset-0 bg-gradient-to-t from-white/10 to-transparent pointer-events-none" />
              </div>
            </div>

            {/* Trajectory Timeline */}
            <div className="space-y-4">
              <span className="text-[11px] font-bold text-[#94A3B8] uppercase tracking-wider">执行序列</span>
              <div className="relative pl-4 space-y-6">
                <div className="absolute left-0 top-2 bottom-2 w-[1px] bg-[#E2E8F0]" />
                
                <div className="relative">
                  <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-[#3B82F6] ring-4 ring-blue-50" />
                  <div className="text-xs font-bold text-[#1E293B]">起始点</div>
                  <div className="text-[10px] text-[#64748B]">充电桩 A-01</div>
                </div>

                {steps.map((step, i) => (
                  <motion.div 
                    key={step.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="relative group"
                  >
                    <div className={`absolute -left-[21px] top-1 w-3 h-3 rounded-full border-2 bg-white transition-all ${
                      step.type === 'move' ? 'border-[#10B981]' : 
                      step.type === 'fixed' ? 'border-[#3B82F6]' : 
                      'border-[#A855F7]'
                    }`} />
                    <div className="flex justify-between items-start">
                      <div className="text-xs font-bold text-[#1E293B]">{step.title}</div>
                      <span className="text-[9px] font-mono text-[#94A3B8]">00:{12 * (i+1)}</span>
                    </div>
                    <div className="text-[10px] text-[#64748B] mt-0.5 line-clamp-1 italic">
                      {step.type === 'move' ? `从 #${step.startPointId} 前往 #${step.endPointId}` : 
                       step.type === 'fixed' ? `播报: "${step.content}"` : 
                       '开启智能对话'}
                    </div>
                  </motion.div>
                ))}

                <div className="relative opacity-40">
                  <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-[#CBD5E1]" />
                  <div className="text-xs font-bold text-[#64748B]">任务结束</div>
                </div>
              </div>
            </div>
          </div>

          {/* Simulation Controls & Stats */}
          <div className="p-6 bg-white border-t border-[#E5E9F0] space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="text-[10px] font-bold text-[#94A3B8] uppercase">预计时长</div>
                <div className="text-lg font-mono font-bold text-[#1E293B]">04:28</div>
              </div>
              <div className="space-y-1">
                <div className="text-[10px] font-bold text-[#94A3B8] uppercase">预计能耗</div>
                <div className="text-lg font-mono font-bold text-[#1E293B]">1.2%</div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="h-1.5 w-full bg-[#F1F5F9] rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-[#10B981]" 
                  animate={{ width: isPlaying ? ['0%', '100%'] : '0%' }}
                  transition={{ duration: 10, repeat: isPlaying ? Infinity : 0, ease: "linear" }}
                />
              </div>
              <div className="flex justify-between items-center">
                <div className="flex gap-2">
                  <button className="w-10 h-10 rounded-xl bg-[#F1F5F9] flex items-center justify-center text-[#1E293B] hover:bg-[#E2E8F0] transition-all">
                    <SkipBack className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => setIsPlaying(!isPlaying)}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg transition-all ${isPlaying ? 'bg-[#EF4444] shadow-red-200 hover:bg-[#DC2626]' : 'bg-[#3B82F6] shadow-blue-200 hover:bg-[#2563EB]'}`}
                  >
                    {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
                  </button>
                  <button className="w-10 h-10 rounded-xl bg-[#F1F5F9] flex items-center justify-center text-[#1E293B] hover:bg-[#E2E8F0] transition-all">
                    <SkipForward className="w-4 h-4" />
                  </button>
                </div>
                <div className="text-[10px] font-bold text-[#64748B] bg-[#F1F5F9] px-2 py-1 rounded-lg">
                  1x Speed
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
      ) : (
        <div className="flex-1 overflow-y-auto bg-[#F8FAFC] p-12">
           {/* Placeholder for other steps */}
           <div className="max-w-4xl mx-auto space-y-8">
             {currentStepIndex === 0 && (
               <div className="space-y-6">
                 <div className="bg-white p-8 rounded-2xl border border-[#E5E9F0] shadow-sm space-y-6">
                   <div className="flex items-center gap-8">
                     <div className="w-24 text-sm text-[#64748B] text-right font-medium">应用名称 <span className="text-red-500">*</span></div>
                     <input className="flex-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#3B82F6] transition-colors" defaultValue="总部大堂导览" />
                   </div>
                   <div className="flex items-center gap-8">
                     <div className="w-24 text-sm text-[#64748B] text-right font-medium">Bundle ID</div>
                     <input className="flex-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm text-[#94A3B8]" placeholder="自动生成" readOnly />
                   </div>
                   <div className="flex items-start gap-8">
                     <div className="w-24 text-sm text-[#64748B] text-right mt-3 font-medium">应用描述</div>
                     <textarea className="flex-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm h-32 resize-none focus:outline-none focus:border-[#3B82F6] transition-colors" defaultValue="用于小鹏总部大堂导览" />
                   </div>
                 </div>
                 <div className="flex justify-end">
                   <button 
                     onClick={() => setCurrentStepIndex(1)}
                     className="px-10 py-3 bg-[#3B82F6] text-white rounded-xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-600 transition-all active:scale-95"
                   >
                     下一步
                   </button>
                 </div>
               </div>
             )}
             {currentStepIndex === 1 && (
               <div className="space-y-8">
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                   <div className="md:col-span-2 space-y-8">
                     <div className="space-y-4">
                       <h3 className="text-sm font-bold text-[#1E293B]">选择应用模板</h3>
                       <div className="flex gap-4">
                         {['导览', '导游', '导巡', '自定义'].map((t) => (
                           <button 
                             key={t} 
                             onClick={() => setSelectedTemplate(t)}
                             className={`px-12 py-2.5 rounded-xl text-sm font-medium border transition-all ${selectedTemplate === t ? 'border-[#3B82F6] text-[#3B82F6] bg-white shadow-sm' : 'border-[#E2E8F0] text-[#64748B] bg-[#F1F5F9] hover:bg-white'}`}
                           >
                             {t}
                           </button>
                         ))}
                       </div>
                     </div>
                     <div className="space-y-4">
                       <h3 className="text-sm font-bold text-[#1E293B]">编辑Promot</h3>
                       <div className="bg-white p-8 rounded-2xl border border-[#E5E9F0] shadow-sm">
                         <div 
                           className="text-sm text-[#1E293B] leading-relaxed whitespace-pre-wrap font-medium min-h-[200px] focus:outline-none" 
                           contentEditable
                           onBlur={(e) => setPrompt(e.currentTarget.textContent || '')}
                           suppressContentEditableWarning
                         >
                           {prompt}
                         </div>
                       </div>
                     </div>
                   </div>
                   
                   {/* Robot Preview */}
                   <div className="space-y-4">
                     <h3 className="text-sm font-bold text-[#1E293B]">机器人预览</h3>
                     <div className="bg-white p-8 rounded-2xl border border-[#E5E9F0] shadow-sm flex flex-col items-center justify-center aspect-square relative overflow-hidden group">
                       <div className="absolute inset-0 bg-gradient-to-b from-blue-50/50 to-transparent pointer-events-none" />
                       <motion.div
                         className="relative z-10"
                         animate={{
                           y: [0, -10, 0],
                           rotate: [0, 1, -1, 0]
                         }}
                         transition={{
                           duration: 4,
                           repeat: Infinity,
                           ease: "easeInOut"
                         }}
                       >
                         <img 
                           src="https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&q=80&w=400" 
                           alt="Robot Preview"
                           className="w-48 h-48 object-contain drop-shadow-2xl"
                           referrerPolicy="no-referrer"
                         />
                         <motion.div 
                           className="absolute top-1/4 left-1/2 -translate-x-1/2 w-16 h-16 bg-blue-400/20 rounded-full blur-2xl"
                           animate={{
                             opacity: [0.2, 0.5, 0.2],
                             scale: [1, 1.3, 1]
                           }}
                           transition={{
                             duration: 2,
                             repeat: Infinity,
                             ease: "easeInOut"
                           }}
                         />
                       </motion.div>
                       <div className="mt-6 text-center">
                         <div className="text-sm font-bold text-[#1E293B]">Iron</div>
                         <div className="text-[10px] text-[#94A3B8] mt-1 uppercase tracking-widest">Active Status</div>
                       </div>
                     </div>
                   </div>
                 </div>

                 <div className="flex justify-end gap-4">
                   <button 
                     onClick={() => setCurrentStepIndex(0)}
                     className="px-10 py-3 bg-white text-[#64748B] border border-[#E2E8F0] rounded-xl font-bold hover:bg-gray-50 transition-all"
                   >
                     上一步
                   </button>
                   <button 
                     onClick={() => setCurrentStepIndex(2)}
                     className="px-10 py-3 bg-[#3B82F6] text-white rounded-xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-600 transition-all active:scale-95"
                   >
                     下一步
                   </button>
                 </div>
               </div>
             )}
             {currentStepIndex === 2 && (
               <div className="space-y-6">
                 <div className="bg-white p-8 rounded-2xl border border-[#E5E9F0] shadow-sm space-y-6">
                   <div className="flex items-center gap-8">
                     <div className="w-24 text-sm text-[#64748B] text-right font-medium">选择地图 <span className="text-red-500">*</span></div>
                     <div className="relative flex-1">
                       <div 
                         onClick={() => setIsMapDropdownOpen(!isMapDropdownOpen)}
                         className={`bg-[#F8FAFC] border rounded-xl px-4 py-3 text-sm flex justify-between items-center cursor-pointer transition-all ${
                           isMapDropdownOpen ? 'border-[#3B82F6] ring-2 ring-[#3B82F6]/10' : 'border-[#E2E8F0] hover:border-[#3B82F6]'
                         }`}
                       >
                         <span className={selectedMap ? 'text-[#1E293B]' : 'text-[#94A3B8]'}>
                           {selectedMap || '请选择地图'}
                         </span>
                         <ChevronRight className={`w-4 h-4 transition-transform ${isMapDropdownOpen ? '-rotate-90' : 'rotate-90'}`} />
                       </div>
                       
                       <AnimatePresence>
                         {isMapDropdownOpen && (
                           <motion.div 
                             initial={{ opacity: 0, y: 10 }}
                             animate={{ opacity: 1, y: 0 }}
                             exit={{ opacity: 0, y: 10 }}
                             className="absolute top-full left-0 right-0 mt-2 bg-white border border-[#E5E9F0] rounded-xl shadow-xl z-50 overflow-hidden"
                           >
                             {SAMPLE_MAPS.map((map) => (
                               <div 
                                 key={map}
                                 onClick={() => {
                                   setSelectedMap(map);
                                   setIsMapDropdownOpen(false);
                                 }}
                                 className="px-4 py-3 text-sm text-[#475569] hover:bg-[#F8FAFC] hover:text-[#3B82F6] cursor-pointer transition-colors border-b border-[#F1F5F9] last:border-0"
                               >
                                 {map}
                               </div>
                             ))}
                           </motion.div>
                         )}
                       </AnimatePresence>
                     </div>
                   </div>
                   <div className="flex items-center gap-8">
                     <div className="w-24 text-sm text-[#64748B] text-right font-medium">选择知识库</div>
                     <div className="flex-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm text-[#94A3B8] flex justify-between items-center cursor-pointer hover:border-[#3B82F6] transition-colors">
                       <span>{selectedKB || '请选择知识库'} (KB) (v10)</span>
                       <ChevronRight className="w-4 h-4 rotate-90" />
                     </div>
                   </div>
                 </div>
                 <div className="flex justify-end gap-4">
                   <button 
                     onClick={() => setCurrentStepIndex(1)}
                     className="px-10 py-3 bg-white text-[#64748B] border border-[#E2E8F0] rounded-xl font-bold hover:bg-gray-50 transition-all"
                   >
                     上一步
                   </button>
                   <button 
                     onClick={() => setCurrentStepIndex(3)}
                     className="px-10 py-3 bg-[#3B82F6] text-white rounded-xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-600 transition-all active:scale-95"
                   >
                     下一步
                   </button>
                 </div>
               </div>
             )}
           </div>
        </div>
      )}

      {/* Floating Tooltips / Overlays (Simulated) */}
      <div className="fixed bottom-24 right-8 flex flex-col gap-2">
        <button className="w-10 h-10 bg-white rounded-full shadow-lg border border-[#E5E9F0] flex items-center justify-center text-[#3B82F6] hover:scale-110 transition-transform">
          <MessageSquare className="w-5 h-5" />
        </button>
        <button className="w-10 h-10 bg-[#3B82F6] rounded-full shadow-lg flex items-center justify-center text-white hover:scale-110 transition-transform">
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {/* Large Image Preview Modal */}
      <AnimatePresence>
        {isPreviewModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-8"
            onClick={() => setIsPreviewModalOpen(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative max-w-5xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-[#F0F2F5] flex items-center justify-between">
                <h3 className="font-bold text-[#1E293B]">轨迹大图预览</h3>
                <button 
                  onClick={() => setIsPreviewModalOpen(false)}
                  className="p-2 hover:bg-[#F1F5F9] rounded-xl transition-all"
                >
                  <X className="w-5 h-5 text-[#64748B]" />
                </button>
              </div>
              
              <div className="p-8 bg-[#F8FAFC] flex items-center justify-center overflow-auto max-h-[70vh]">
                <div className="relative w-full max-w-4xl aspect-[1000/625] bg-white rounded-2xl shadow-lg overflow-hidden border border-[#E2E8F0]">
                  <img 
                    src="https://i.postimg.cc/q7t28Z2p/20260326-101155.jpg" 
                    alt="Large Preview Map"
                    className="absolute inset-0 w-full h-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                  
                  <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1000 625">
                    {/* Background Path (Static) */}
                    <path 
                      d={steps
                        .filter(s => s.type === 'move' && s.startPointId && s.endPointId)
                        .map((s) => {
                          const start = INITIAL_POINTS.find(p => p.id === s.startPointId);
                          const end = INITIAL_POINTS.find(p => p.id === s.endPointId);
                          return `M${start?.x},${start?.y} L${end?.x},${end?.y}`;
                        })
                        .join(' ')}
                      fill="none" 
                      stroke="#CBD5E1" 
                      strokeWidth="6" 
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeOpacity="0.5"
                    />
                    
                    {/* Animated Sequence Path */}
                    <motion.path 
                      d={steps
                        .filter(s => s.type === 'move' && s.startPointId && s.endPointId)
                        .map((s) => {
                          const start = INITIAL_POINTS.find(p => p.id === s.startPointId);
                          const end = INITIAL_POINTS.find(p => p.id === s.endPointId);
                          return `M${start?.x},${start?.y} L${end?.x},${end?.y}`;
                        })
                        .join(' ')}
                      fill="none" 
                      stroke="#3B82F6" 
                      strokeWidth="6" 
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="12 6"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: isPlaying ? 1 : 0 }}
                      transition={{ duration: 4, repeat: isPlaying ? Infinity : 0, ease: "easeInOut" }}
                    />

                    {/* Sequential Points */}
                    {steps.filter(s => s.type === 'move' && s.startPointId && s.endPointId).map((s, idx) => {
                      const start = INITIAL_POINTS.find(point => point.id === s.startPointId);
                      const end = INITIAL_POINTS.find(point => point.id === s.endPointId);
                      if (!start || !end) return null;
                      return (
                        <g key={`modal-${s.id}-${idx}`}>
                          <circle cx={start.x} cy={start.y} r="10" fill="#94A3B8" />
                          <text x={start.x} y={start.y - 15} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#64748B">S{idx + 1}</text>
                          
                          <circle cx={end.x} cy={end.y} r="16" fill="#3B82F6" className="shadow-lg" />
                          <text x={end.x} y={end.y + 5} textAnchor="middle" fontSize="12" fontWeight="bold" fill="white">{idx + 1}</text>
                          <text x={end.x} y={end.y - 22} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1E293B" className="drop-shadow-sm">{end.label}</text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>

              <div className="p-6 border-t border-[#F0F2F5] flex justify-end gap-3 bg-white">
                <button 
                  onClick={() => setIsPreviewModalOpen(false)}
                  className="px-6 py-2.5 text-sm font-bold text-white bg-[#3B82F6] rounded-xl shadow-lg hover:bg-[#2563EB] transition-all"
                >
                  关闭预览
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Action Selection Modal */}
      <AnimatePresence>
        {isActionModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-sm p-8"
            onClick={() => setIsActionModalOpen(false)}
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative max-w-6xl w-full bg-white rounded-[32px] overflow-hidden shadow-2xl flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-8 pb-4 flex items-center justify-between">
                <h3 className="text-2xl font-bold text-[#1E293B]">插入动作</h3>
                <button 
                  onClick={() => setIsActionModalOpen(false)}
                  className="p-2 hover:bg-[#F1F5F9] rounded-full transition-all"
                >
                  <X className="w-6 h-6 text-[#64748B]" />
                </button>
              </div>
              
              <div className="flex-1 p-8 pt-4 overflow-y-auto max-h-[70vh]">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                  {AVAILABLE_ACTIONS.map((action) => (
                    <motion.div
                      key={action.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setTempSelectedActionId(action.id)}
                      className={`relative group cursor-pointer rounded-2xl overflow-hidden border-2 transition-all ${
                        tempSelectedActionId === action.id 
                          ? 'border-[#3B82F6] ring-4 ring-[#3B82F6]/10' 
                          : 'border-transparent hover:border-[#E2E8F0]'
                      }`}
                    >
                      <div className="aspect-[3/4] bg-[#F8FAFC] relative overflow-hidden flex items-center justify-center p-4">
                        <motion.div
                          className="w-full h-full relative"
                          animate={{
                            y: [0, -10, 0],
                            rotate: [0, 1, -1, 0]
                          }}
                          transition={{
                            duration: 4,
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay: Math.random() * 2
                          }}
                        >
                          <motion.img 
                            src={action.image} 
                            alt={action.name}
                            className="w-full h-full object-contain"
                            animate={tempSelectedActionId === action.id ? {
                              scale: [1, 1.05, 1],
                              filter: ["brightness(1) contrast(1)", "brightness(1.1) contrast(1.1)", "brightness(1) contrast(1)"]
                            } : {
                              scale: [1, 1.02, 1]
                            }}
                            transition={{ 
                              duration: 2, 
                              repeat: Infinity,
                              ease: "easeInOut"
                            }}
                            referrerPolicy="no-referrer"
                          />
                          {/* Digital Face Glow Effect */}
                          <motion.div 
                            className="absolute top-1/4 left-1/2 -translate-x-1/2 w-12 h-12 bg-blue-400/20 rounded-full blur-xl"
                            animate={{
                              opacity: [0.2, 0.5, 0.2],
                              scale: [1, 1.2, 1]
                            }}
                            transition={{
                              duration: 2,
                              repeat: Infinity,
                              ease: "easeInOut"
                            }}
                          />
                        </motion.div>
                        {/* Overlay for hover/select */}
                        <div className={`absolute inset-0 transition-opacity ${
                          tempSelectedActionId === action.id ? 'bg-[#3B82F6]/5' : 'bg-transparent group-hover:bg-black/5'
                        }`} />
                      </div>
                      <div className={`p-4 text-center transition-colors ${
                        tempSelectedActionId === action.id ? 'bg-[#EFF6FF]' : 'bg-[#F1F5F9]'
                      }`}>
                        <span className={`text-sm font-bold ${
                          tempSelectedActionId === action.id ? 'text-[#3B82F6]' : 'text-[#475569]'
                        }`}>
                          {action.name}
                        </span>
                      </div>
                      
                      {/* Selection Checkmark */}
                      {tempSelectedActionId === action.id && (
                        <div className="absolute top-3 right-3 w-6 h-6 bg-[#3B82F6] rounded-full flex items-center justify-center shadow-lg">
                          <CheckCircle2 className="w-4 h-4 text-white" />
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="p-8 border-t border-[#F0F2F5] flex justify-end gap-4 bg-white">
                <button 
                  onClick={() => setIsActionModalOpen(false)}
                  className="px-8 py-3 text-sm font-bold text-[#64748B] bg-white border border-[#E2E8F0] rounded-2xl hover:bg-[#F8FAFC] transition-all"
                >
                  取消
                </button>
                <button 
                  disabled={!tempSelectedActionId}
                  onClick={confirmInsertAction}
                  className={`px-8 py-3 text-sm font-bold text-white rounded-2xl shadow-xl transition-all ${
                    tempSelectedActionId 
                      ? 'bg-gradient-to-r from-[#1E293B] to-[#3B82F6] hover:scale-105 active:scale-95' 
                      : 'bg-[#CBD5E1] cursor-not-allowed'
                  }`}
                >
                  插入动作
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Sub-components ---

function StepIndicator({ label, status, onClick }: { label: string; status: 'done' | 'active' | 'todo'; onClick?: () => void }) {
  return (
    <div className="flex items-center gap-2 cursor-pointer group" onClick={onClick}>
      <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
        status === 'done' ? 'bg-[#3B82F6] text-white' : 
        status === 'active' ? 'bg-[#3B82F6] text-white shadow-[0_0_0_4px_rgba(59,130,246,0.1)]' : 
        'border-2 border-[#E2E8F0] bg-white'
      }`}>
        {status === 'done' ? (
          <CheckCircle2 className="w-4 h-4" />
        ) : status === 'active' ? (
          <Clock className="w-3.5 h-3.5" />
        ) : (
          <div className="w-1.5 h-1.5 rounded-full bg-[#E2E8F0]" />
        )}
      </div>
      <span className={`text-sm font-medium transition-colors ${
        status === 'active' ? 'text-[#1E293B]' : 'text-[#94A3B8] group-hover:text-[#64748B]'
      }`}>{label}</span>
    </div>
  );
}

function ModuleSelector({ icon, title, desc, onClick }: { icon: React.ReactNode; title: string; desc: string; onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="flex-1 bg-white p-4 rounded-xl border border-[#E5E9F0] shadow-sm hover:border-[#3B82F6] hover:shadow-md transition-all text-left group"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="p-2 bg-[#F8FAFC] rounded-lg text-[#64748B] group-hover:bg-[#EBF5FF] group-hover:text-[#3B82F6] transition-colors">
          {icon}
        </div>
        <Plus className="w-4 h-4 text-[#CBD5E1] group-hover:text-[#3B82F6]" />
      </div>
      <div className="font-bold text-sm mb-1">{title}</div>
      <div className="text-[10px] text-[#999] leading-relaxed">{desc}</div>
    </button>
  );
}
