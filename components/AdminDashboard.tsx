import React, { useState } from 'react';
import { Scenario } from '../types';

interface AdminDashboardProps {
  scenarios: Scenario[];
  onSave: (scenarios: Scenario[]) => void;
  onExit: () => void;
}

const COLORS = [
  { label: 'Green', value: 'bg-green-400' },
  { label: 'Blue', value: 'bg-blue-400' },
  { label: 'Yellow', value: 'bg-yellow-400' },
  { label: 'Indigo', value: 'bg-indigo-400' },
  { label: 'Red', value: 'bg-red-400' },
  { label: 'Pink', value: 'bg-pink-400' },
  { label: 'Purple', value: 'bg-purple-400' },
  { label: 'Orange', value: 'bg-orange-400' },
];

const AdminDashboard: React.FC<AdminDashboardProps> = ({ scenarios, onSave, onExit }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Scenario>>({});

  const handleCreateNew = () => {
    const newId = `custom_${Date.now()}`;
    const newScenario: Scenario = {
      id: newId,
      title: '新课程',
      description: '课程描述...',
      imageUrl: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b',
      slides: ['https://images.unsplash.com/photo-1503676260728-1c00da094a0b'],
      difficulty: 'Easy',
      color: 'bg-green-400',
      promptContext: 'Describe this scene.'
    };
    setEditingId(newId);
    setFormData(newScenario);
  };

  const handleEdit = (scenario: Scenario) => {
    setEditingId(scenario.id);
    setFormData({ ...scenario });
  };

  const handleDelete = (id: string) => {
    if (window.confirm('确定要删除这个课程吗？')) {
      const updated = scenarios.filter(s => s.id !== id);
      onSave(updated);
      if (editingId === id) {
        setEditingId(null);
        setFormData({});
      }
    }
  };

  const handleSaveForm = () => {
    if (!formData.id || !formData.title) return;

    const updatedScenario = formData as Scenario;
    const existingIndex = scenarios.findIndex(s => s.id === updatedScenario.id);

    let newScenarios = [...scenarios];
    if (existingIndex >= 0) {
      newScenarios[existingIndex] = updatedScenario;
    } else {
      newScenarios.push(updatedScenario);
    }

    onSave(newScenarios);
    setEditingId(null);
    setFormData({});
  };

  const updateSlide = (index: number, value: string) => {
    const newSlides = [...(formData.slides || [])];
    newSlides[index] = value;
    setFormData({ ...formData, slides: newSlides });
  };

  const addSlide = () => {
    const newSlides = [...(formData.slides || []), ''];
    setFormData({ ...formData, slides: newSlides });
  };

  const removeSlide = (index: number) => {
    const newSlides = [...(formData.slides || [])];
    newSlides.splice(index, 1);
    setFormData({ ...formData, slides: newSlides });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 text-white p-2 rounded-lg">
             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />
             </svg>
          </div>
          <h1 className="text-xl font-bold text-slate-800">课程后台管理</h1>
        </div>
        <button 
          onClick={onExit}
          className="text-slate-500 hover:text-slate-800 font-medium px-4 py-2 hover:bg-slate-100 rounded-lg transition-colors"
        >
          退出后台
        </button>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar: List */}
        <aside className="w-80 bg-white border-r border-slate-200 flex flex-col overflow-y-auto">
          <div className="p-4 border-b border-slate-100">
            <button 
              onClick={handleCreateNew}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              新建课程
            </button>
          </div>
          <div className="flex-1 p-2 space-y-2">
            {scenarios.map(scenario => (
              <div 
                key={scenario.id}
                onClick={() => handleEdit(scenario)}
                className={`p-3 rounded-xl cursor-pointer transition-all border-2 flex items-center gap-3 ${editingId === scenario.id ? 'bg-blue-50 border-blue-500' : 'bg-white border-transparent hover:bg-slate-50 hover:border-slate-200'}`}
              >
                <img src={scenario.imageUrl} alt="" className="w-12 h-12 rounded-lg object-cover bg-slate-200" />
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-slate-800 truncate">{scenario.title}</h3>
                  <p className="text-xs text-slate-500 truncate">{scenario.description}</p>
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Main: Editor */}
        <main className="flex-1 overflow-y-auto bg-slate-50 p-8">
          {editingId ? (
            <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h2 className="text-lg font-bold text-slate-700">编辑课程</h2>
                <button onClick={() => handleDelete(editingId)} className="text-red-500 hover:text-red-700 text-sm font-medium px-3 py-1 rounded hover:bg-red-50">
                  删除此课程
                </button>
              </div>
              
              <div className="p-8 space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-600 block">课程标题</label>
                    <input 
                      type="text" 
                      value={formData.title || ''}
                      onChange={e => setFormData({...formData, title: e.target.value})}
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                    />
                  </div>
                   <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-600 block">难度等级</label>
                    <select 
                      value={formData.difficulty || 'Easy'}
                      onChange={e => setFormData({...formData, difficulty: e.target.value as any})}
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-blue-500 outline-none"
                    >
                      <option value="Easy">Easy (入门)</option>
                      <option value="Medium">Medium (进阶)</option>
                      <option value="Hard">Hard (挑战)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                   <label className="text-sm font-bold text-slate-600 block">课程简介</label>
                   <textarea 
                     value={formData.description || ''}
                     onChange={e => setFormData({...formData, description: e.target.value})}
                     className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-blue-500 outline-none h-20 resize-none"
                   />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-600 block">主题颜色</label>
                    <div className="flex gap-2 flex-wrap">
                      {COLORS.map(c => (
                        <button
                          key={c.value}
                          onClick={() => setFormData({...formData, color: c.value})}
                          className={`w-8 h-8 rounded-full ${c.value} border-2 ${formData.color === c.value ? 'border-slate-800 scale-110' : 'border-transparent hover:scale-105'} transition-all shadow-sm`}
                          title={c.label}
                        />
                      ))}
                    </div>
                </div>

                <div className="space-y-2">
                   <label className="text-sm font-bold text-slate-600 block">封面图片 URL</label>
                   <div className="flex gap-3">
                     <input 
                        type="text" 
                        value={formData.imageUrl || ''}
                        onChange={e => setFormData({...formData, imageUrl: e.target.value})}
                        className="flex-1 px-4 py-2 rounded-lg border border-slate-300 focus:border-blue-500 outline-none text-sm font-mono text-slate-600"
                        placeholder="https://..."
                     />
                     <div className="w-10 h-10 rounded border border-slate-200 overflow-hidden bg-slate-100 flex-shrink-0">
                        {formData.imageUrl && <img src={formData.imageUrl} className="w-full h-full object-cover" alt="Preview" />}
                     </div>
                   </div>
                </div>
                
                {/* AI Prompt */}
                <div className="space-y-2 bg-blue-50 p-4 rounded-xl border border-blue-100">
                   <label className="text-sm font-bold text-blue-800 block flex items-center gap-2">
                     🤖 AI 引导指令 (Prompt Context)
                     <span className="text-xs font-normal text-blue-600 bg-white px-2 py-0.5 rounded-full border border-blue-200">重要</span>
                   </label>
                   <p className="text-xs text-blue-600 mb-2">告诉豆豆老师这节课的主题是什么，应该引导孩子聊什么内容。</p>
                   <textarea 
                     value={formData.promptContext || ''}
                     onChange={e => setFormData({...formData, promptContext: e.target.value})}
                     className="w-full px-4 py-2 rounded-lg border border-blue-200 focus:border-blue-500 outline-none h-24 text-sm resize-none"
                     placeholder="例如：我们在动物园。请引导孩子描述狮子和老虎的样子..."
                   />
                </div>

                {/* Slides Manager */}
                <div className="space-y-3 pt-4 border-t border-slate-200">
                  <div className="flex justify-between items-end">
                     <label className="text-sm font-bold text-slate-600 block">
                        幻灯片图片 ({formData.slides?.length || 0})
                     </label>
                     <button onClick={addSlide} className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1 rounded font-bold transition-colors">
                       + 添加图片
                     </button>
                  </div>
                  
                  <div className="space-y-3">
                    {formData.slides?.map((slide, idx) => (
                      <div key={idx} className="flex gap-3 items-center group">
                        <span className="text-xs font-mono text-slate-400 w-4">{idx + 1}</span>
                        <div className="w-12 h-12 rounded border border-slate-200 overflow-hidden bg-slate-100 flex-shrink-0">
                            {slide && <img src={slide} className="w-full h-full object-cover" alt="" />}
                        </div>
                        <input 
                           type="text" 
                           value={slide} 
                           onChange={e => updateSlide(idx, e.target.value)}
                           className="flex-1 px-3 py-2 rounded border border-slate-300 focus:border-blue-500 outline-none text-xs font-mono"
                           placeholder="图片链接..."
                        />
                        <button 
                          onClick={() => removeSlide(idx)}
                          className="text-slate-300 hover:text-red-500 p-2 transition-colors"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                             <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 10.23 1.482l.149-.022.841 10.518A2.75 2.75 0 007.596 19h4.807a2.75 2.75 0 002.742-2.53l.841-10.52.149.023a.75.75 0 00.23-1.482A41.03 41.03 0 0014 4.193V3.75A2.75 2.75 0 0011.25 1h-2.5zM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4zM8.58 7.72a.75.75 0 00-1.5.06l.3 7.5a.75.75 0 101.5-.06l-.3-7.5zm4.34.06a.75.75 0 10-1.5-.06l-.3 7.5a.75.75 0 101.5.06l.3-7.5z" clipRule="evenodd" />
                          </svg>
                        </button>
                      </div>
                    ))}
                    {(!formData.slides || formData.slides.length === 0) && (
                      <div className="text-center py-4 text-slate-400 text-sm border-2 border-dashed border-slate-200 rounded-lg">
                        暂无图片，请点击上方按钮添加
                      </div>
                    )}
                  </div>
                </div>

              </div>

              {/* Actions */}
              <div className="p-6 bg-slate-50 border-t border-slate-200 flex justify-end gap-3 sticky bottom-0">
                <button 
                  onClick={() => {
                    setEditingId(null);
                    setFormData({});
                  }}
                  className="px-6 py-2 rounded-lg text-slate-600 font-medium hover:bg-slate-200 transition-colors"
                >
                  取消
                </button>
                <button 
                  onClick={handleSaveForm}
                  className="px-8 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-200 transition-all transform active:scale-95"
                >
                  保存课程
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
               <div className="w-24 h-24 bg-slate-200 rounded-full flex items-center justify-center mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                  </svg>
               </div>
               <p className="text-lg">请在左侧选择一个课程进行编辑，或新建课程</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;