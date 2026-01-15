// ==UserScript==
// @name         智慧树网复制粘贴限制解除
// @description  解除智慧树网复制粘贴限制，随意复制,随意粘贴
// 原文来源：https://zhuanlan.zhihu.com/p/634092975
// 内容均由ai生成，仅用于学习和研究，不用于任何商业用途
// ==/UserScript==

(function() {
    'use strict';

    // 移除页面上所有元素的选择和复制粘贴限制
    function removeRestrictions() {
        // 获取所有元素
        const elements = document.querySelectorAll('*');
        
        elements.forEach(element => {
            // 移除选择限制
            element.style.userSelect = 'auto';
            element.style.webkitUserSelect = 'auto';
            element.style.mozUserSelect = 'auto';
            element.style.msUserSelect = 'auto';
            
            // 移除复制粘贴限制
            element.style.webkitTouchCallout = 'auto';
            
            // 移除事件监听器
            element.onselectstart = null;
            element.oncopy = null;
            element.oncut = null;
            element.onpaste = null;
            element.oncontextmenu = null;
            
            // 移除属性限制
            element.removeAttribute('onselectstart');
            element.removeAttribute('oncopy');
            element.removeAttribute('oncut');
            element.removeAttribute('onpaste');
            element.removeAttribute('oncontextmenu');
            element.removeAttribute('unselectable');
        });
        
        // 设置全局事件处理器为null
        document.onselectstart = null;
        document.oncopy = null;
        document.oncut = null;
        document.onpaste = null;
        document.oncontextmenu = null;
        
        // 确保body允许选择
        document.body.style.userSelect = 'auto';
    }
    
    // 自定义粘贴功能，确保可以粘贴内容
    function enablePaste() {
        // 添加全局粘贴事件监听器
        document.addEventListener('paste', function(e) {
            // 确保事件不被阻止
            e.stopPropagation();
            
            // 如果是输入元素或可编辑元素
            if (e.target.isContentEditable || 
                e.target.tagName === 'INPUT' || 
                e.target.tagName === 'TEXTAREA') {
                
                // 获取剪贴板数据
                const clipboardData = e.clipboardData || window.clipboardData;
                const pastedText = clipboardData.getData('text');
                
                // 如果有粘贴内容，手动插入
                if (pastedText) {
                    // 防止默认行为
                    e.preventDefault();
                    
                    // 根据元素类型选择不同的插入方式
                    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                        // 对于输入框和文本域
                        const start = e.target.selectionStart;
                        const end = e.target.selectionEnd;
                        const value = e.target.value;
                        
                        // 插入文本
                        e.target.value = value.substring(0, start) + pastedText + value.substring(end);
                        
                        // 设置光标位置
                        const newPosition = start + pastedText.length;
                        e.target.selectionStart = newPosition;
                        e.target.selectionEnd = newPosition;
                        
                        // 触发输入事件，确保网站能检测到内容变化
                        const inputEvent = new Event('input', { bubbles: true });
                        e.target.dispatchEvent(inputEvent);
                        
                        const changeEvent = new Event('change', { bubbles: true });
                        e.target.dispatchEvent(changeEvent);
                    } else {
                        // 对于可编辑元素
                        const selection = window.getSelection();
                        if (selection.rangeCount > 0) {
                            // 删除当前选区内容
                            selection.deleteFromDocument();
                            
                            // 创建新的文本节点
                            const textNode = document.createTextNode(pastedText);
                            
                            // 在选区位置插入文本
                            selection.getRangeAt(0).insertNode(textNode);
                            
                            // 将光标移动到插入文本的末尾
                            const range = selection.getRangeAt(0);
                            range.setStartAfter(textNode);
                            range.setEndAfter(textNode);
                            selection.removeAllRanges();
                            selection.addRange(range);
                            
                            // 触发输入事件
                            const inputEvent = new Event('input', { bubbles: true });
                            e.target.dispatchEvent(inputEvent);
                        }
                    }
                }
            }
        }, true); // 使用捕获阶段监听，确保优先处理
        
        // 添加快捷键支持（Ctrl+V）
        document.addEventListener('keydown', function(e) {
            if ((e.ctrlKey || e.metaKey) && e.key === 'v') {
                // 阻止默认事件，但允许我们的自定义处理
                e.preventDefault();
                e.stopPropagation();
                
                // 获取剪贴板内容并粘贴
                navigator.clipboard.readText().then(text => {
                    const target = document.activeElement;
                    
                    if (target && (target.isContentEditable || 
                        target.tagName === 'INPUT' || 
                        target.tagName === 'TEXTAREA')) {
                        
                        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
                            const start = target.selectionStart;
                            const end = target.selectionEnd;
                            const value = target.value;
                            
                            target.value = value.substring(0, start) + text + value.substring(end);
                            
                            const newPosition = start + text.length;
                            target.selectionStart = newPosition;
                            target.selectionEnd = newPosition;
                            
                            const inputEvent = new Event('input', { bubbles: true });
                            target.dispatchEvent(inputEvent);
                            
                            const changeEvent = new Event('change', { bubbles: true });
                            target.dispatchEvent(changeEvent);
                        } else {
                            const selection = window.getSelection();
                            if (selection.rangeCount > 0) {
                                selection.deleteFromDocument();
                                const textNode = document.createTextNode(text);
                                selection.getRangeAt(0).insertNode(textNode);
                                
                                const range = selection.getRangeAt(0);
                                range.setStartAfter(textNode);
                                range.setEndAfter(textNode);
                                selection.removeAllRanges();
                                selection.addRange(range);
                                
                                const inputEvent = new Event('input', { bubbles: true });
                                target.dispatchEvent(inputEvent);
                            }
                        }
                    }
                }).catch(err => {
                    console.error('无法读取剪贴板内容:', err);
                });
            }
        }, true);
    }
    
    // 处理网站可能使用的高级限制
    function handleAdvancedRestrictions() {
        // 防止网站通过检查输入速度来检测粘贴
        const originalValueProperty = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
        const originalTextContentProperty = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
        
        // 重写输入框的value属性
        Object.defineProperty(HTMLInputElement.prototype, 'value', {
            set: function(newValue) {
                const oldValue = this.getAttribute('value') || '';
                
                // 检查是否是快速输入（可能是粘贴）
                if (newValue.length - oldValue.length > 5) {
                    // 模拟正常输入速度
                    const that = this;
                    let i = 0;
                    const chars = newValue.split('');
                    
                    // 先清空
                    originalValueProperty.set.call(this, '');
                    
                    // 逐字符输入
                    function typeChar() {
                        if (i < chars.length) {
                            originalValueProperty.set.call(that, that.value + chars[i]);
                            
                            // 触发输入事件
                            const inputEvent = new Event('input', { bubbles: true });
                            that.dispatchEvent(inputEvent);
                            
                            i++;
                            // 随机延迟，模拟真实输入速度
                            setTimeout(typeChar, Math.random() * 50 + 20);
                        } else {
                            // 输入完成后触发change事件
                            const changeEvent = new Event('change', { bubbles: true });
                            that.dispatchEvent(changeEvent);
                        }
                    }
                    
                    typeChar();
                } else {
                    // 正常输入，直接设置
                    originalValueProperty.set.call(this, newValue);
                }
            },
            get: function() {
                return originalValueProperty.get.call(this);
            }
        });
        
        // 处理动态加载的脚本
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'childList') {
                    mutation.addedNodes.forEach((node) => {
                        // 检查是否是脚本标签
                        if (node.tagName === 'SCRIPT') {
                            // 检查脚本内容是否包含限制代码
                            const scriptContent = node.textContent || '';
                            if (scriptContent.includes('paste') || 
                                scriptContent.includes('copy') || 
                                scriptContent.includes('selectstart') ||
                                scriptContent.includes('contextmenu')) {
                                // 阻止脚本执行
                                node.remove();
                                console.log('移除了包含限制代码的脚本');
                            }
                        }
                    });
                }
            });
        });
        
        // 观察所有脚本标签
        observer.observe(document.head, {
            childList: true,
            subtree: true
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    // 拦截并阻止添加限制的函数
    function interceptRestrictions() {
        // 保存原始的addEventListener方法
        const originalAddEventListener = EventTarget.prototype.addEventListener;
        
        // 重写addEventListener方法
        EventTarget.prototype.addEventListener = function(type, listener, options) {
            // 过滤掉可能限制复制粘贴的事件
            const restrictedEvents = ['selectstart', 'copy', 'cut', 'paste', 'contextmenu'];
            
            if (restrictedEvents.includes(type)) {
                // 检查监听器是否是限制函数
                const listenerStr = listener.toString();
                if (listenerStr.includes('return false') || 
                    listenerStr.includes('preventDefault') ||
                    listenerStr.includes('禁止粘贴') ||
                    listenerStr.includes('粘贴答案')) {
                    // 不添加这个限制监听器
                    console.log(`阻止了限制事件: ${type}`);
                    return;
                }
            }
            
            // 添加其他正常的监听器
            return originalAddEventListener.call(this, type, listener, options);
        };
        
        // 重写setAttribute方法，防止添加限制属性
        const originalSetAttribute = Element.prototype.setAttribute;
        Element.prototype.setAttribute = function(name, value) {
            // 过滤掉限制属性
            const restrictedAttrs = ['onselectstart', 'oncopy', 'oncut', 'onpaste', 'oncontextmenu', 'unselectable'];
            
            if (restrictedAttrs.includes(name)) {
                console.log(`阻止了限制属性: ${name}`);
                return;
            }
            
            return originalSetAttribute.call(this, name, value);
        };
        
        // 重写alert函数，防止显示禁止粘贴警告
        const originalAlert = window.alert;
        window.alert = function(message) {
            if (message.includes('禁止粘贴') || message.includes('粘贴答案')) {
                console.log(`拦截了警告消息: ${message}`);
                return;
            }
            return originalAlert(message);
        };
        
        // 重写confirm函数，防止确认框
        const originalConfirm = window.confirm;
        window.confirm = function(message) {
            if (message.includes('禁止粘贴') || message.includes('粘贴答案')) {
                console.log(`拦截了确认消息: ${message}`);
                return true;
            }
            return originalConfirm(message);
        };
        
        // 重写prompt函数，防止提示框
        const originalPrompt = window.prompt;
        window.prompt = function(message) {
            if (message.includes('禁止粘贴') || message.includes('粘贴答案')) {
                console.log(`拦截了提示消息: ${message}`);
                return '';
            }
            return originalPrompt(message);
        };
        
        // 重写自定义弹出框函数
        const originalShowModal = HTMLDialogElement.prototype.showModal;
        if (originalShowModal) {
            HTMLDialogElement.prototype.showModal = function() {
                const dialogContent = this.textContent || this.innerText;
                if (dialogContent.includes('禁止粘贴') || dialogContent.includes('粘贴答案')) {
                    console.log(`拦截了模态框`);
                    return;
                }
                return originalShowModal.call(this);
            };
        }
    }

    // 处理动态加载的内容
    function handleDynamicContent() {
        // 使用MutationObserver监听DOM变化
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                // 当有新节点添加时，移除它们的限制
                if (mutation.addedNodes.length > 0) {
                    removeRestrictions();
                }
            });
        });
        
        // 配置观察者
        const config = {
            childList: true,
            subtree: true
        };
        
        // 开始观察
        observer.observe(document.body, config);
    }

    // 主函数
    function main() {
        // 立即移除现有限制
        removeRestrictions();
        
        // 拦截新的限制
        interceptRestrictions();
        
        // 启用自定义粘贴功能
        enablePaste();
        
        // 处理高级限制
        handleAdvancedRestrictions();
        
        // 处理动态内容
        handleDynamicContent();
        
        console.log('智慧树网复制粘贴限制已解除！');
    }

    // 页面加载完成后执行
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', main);
    } else {
        main();
    }

    // 定期执行以确保限制被持续解除
    setInterval(removeRestrictions, 2000);

})();