/**
 * BitInt Explorer - 原生 JS 实现
 * - 整数类型位表示可视化工具
 * - 支持标准整数类型：char、short、int、long 等
 * - 支持自定义任意位宽的有符号/无符号整数
 * - 实时显示位表示、十六进制、十进制、有符号/无符号解释
 */

// 默认整数类型定义
let TYPES = [
  { key: "char",   title: "char (8-bit signed)",    bits: 8,  signed: true,  isCustom: false },
  { key: "uchar",  title: "uchar (8-bit unsigned)",  bits: 8,  signed: false, isCustom: false },
  { key: "short",  title: "short (16-bit signed)",   bits: 16, signed: true,  isCustom: false },
  { key: "ushort", title: "ushort (16-bit unsigned)", bits: 16, signed: false, isCustom: false },
  { key: "int",    title: "int (32-bit signed)",     bits: 32, signed: true,  isCustom: false },
  { key: "uint",   title: "uint (32-bit unsigned)",  bits: 32, signed: false, isCustom: false },
  { key: "long",   title: "long (64-bit signed)",    bits: 64, signed: true,  isCustom: false },
  { key: "ulong",  title: "ulong (64-bit unsigned)", bits: 64, signed: false, isCustom: false },
];

// 自定义整数类型管理
const CustomTypeManager = {
  // 添加自定义类型
  addType(bits, signed) {
    // 验证输入
    const validation = this.validateType(bits, signed);
    if (!validation.valid) {
      throw new Error(validation.error);
    }
    
    // 自动生成类型名称
    const name = this.generateTypeName(bits, signed);
    
    // 生成唯一key
    const key = this.generateKey(name);
    
    const type = {
      key,
      title: name,
      bits,
      signed,
      isCustom: true
    };
    
    TYPES.push(type);
    return type;
  },
  
  // 删除自定义类型
  removeType(key) {
    const index = TYPES.findIndex(t => t.key === key && t.isCustom);
    if (index > -1) {
      TYPES.splice(index, 1);
      return true;
    }
    return false;
  },
  
  // 自动生成类型名称
  generateTypeName(bits, signed) {
    const signPrefix = signed ? 'signed' : 'unsigned';
    return `${signPrefix}${bits}`;
  },
  
  // 生成类型预览文本
  generatePreviewText(bits, signed) {
    const name = this.generateTypeName(bits, signed);
    const range = this.getValueRange(bits, signed);
    return `${name} (范围: ${range})`;
  },
  
  // 获取数值范围
  getValueRange(bits, signed) {
    if (signed) {
      const max = (1n << BigInt(bits - 1)) - 1n;
      const min = -(1n << BigInt(bits - 1));
      return `${min.toString()} 到 ${max.toString()}`;
    } else {
      const max = (1n << BigInt(bits)) - 1n;
      return `0 到 ${max.toString()}`;
    }
  },
  
  // 验证类型参数
  validateType(bits, signed) {
    if (typeof bits !== 'number' || bits < 1 || bits > 128) {
      return { valid: false, error: "位数必须在1-128之间" };
    }
    
    if (typeof signed !== 'boolean') {
      return { valid: false, error: "符号性必须是布尔值" };
    }
    
    // 检查是否已存在相同配置的类型
    const typeName = this.generateTypeName(bits, signed);
    const existingType = TYPES.find(t => t.title === typeName);
    if (existingType) {
      return { valid: false, error: "已存在相同配置的类型" };
    }
    
    return { valid: true };
  },
  
  // 生成唯一的key
  generateKey(name) {
    const baseKey = name.toLowerCase().replace(/[^a-z0-9]/g, '');
    let key = baseKey;
    let counter = 1;
    
    while (TYPES.find(t => t.key === key)) {
      key = baseKey + counter;
      counter++;
    }
    
    return key;
  }
};

// 小工具函数
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// 位运算函数
function packBits(type, value) {
  const bits = type.bits;
  const mask = (1n << BigInt(bits)) - 1n;
  return BigInt(value) & mask;
}

function unpackBits(type, big) {
  return big;
}

function hexFromBits(type, big) {
  const nibbles = Math.ceil(type.bits / 4);
  let hex = big.toString(16).toUpperCase();
  if (hex.length < nibbles) hex = hex.padStart(nibbles, "0");
  return "0x" + hex;
}

function binaryFromBits(type, big) {
  const binaryStr = big.toString(2);
  return "0b" + binaryStr.padStart(type.bits, "0");
}

// 数值转换函数
function encodeFromNumber(type, num) {
  const bits = type.bits;
  const signed = type.signed;
  
  // 转换为BigInt - 支持直接传入BigInt
  let value;
  if (typeof num === 'bigint') {
    value = num;
  } else {
    value = BigInt(Math.trunc(num));
  }
  
  if (signed) {
    // 有符号整数：检查范围
    const max = (1n << BigInt(bits - 1)) - 1n;
    const min = -(1n << BigInt(bits - 1));
    
    if (value > max) value = max;
    if (value < min) value = min;
    
    // 转换为无符号表示（补码）
    if (value < 0) {
      value = (1n << BigInt(bits)) + value;
    }
  } else {
    // 无符号整数：检查范围
    const max = (1n << BigInt(bits)) - 1n;
    
    if (value > max) value = max;
    if (value < 0) value = 0n;
  }
  
  return value;
}

function decodeToNumber(type, big) {
  const bits = type.bits;
  const signed = type.signed;
  
  if (signed) {
    // 有符号整数：检查最高位
    const signBit = 1n << BigInt(bits - 1);
    if (big & signBit) {
      // 负数：转换为补码
      const value = big - (1n << BigInt(bits));
      return {
        signed: value,
        unsigned: big,
        isSigned: true
      };
    } else {
      // 正数
      return {
        signed: big,
        unsigned: big,
        isSigned: true
      };
    }
  } else {
    // 无符号整数
    return {
      signed: big,
      unsigned: big,
      isSigned: false
    };
  }
}

// 解析十六进制输入
function parseHexToBits(type, hexStr) {
  let s = hexStr.trim();
  if (s.startsWith("0x") || s.startsWith("0X")) s = s.slice(2);
  if (!/^[0-9a-fA-F]*$/.test(s)) return null;
  if (s.length === 0) return 0n;
  
  let big = BigInt("0x" + s);
  const mask = (1n << BigInt(type.bits)) - 1n;
  return big & mask;
}

// 解析二进制输入
function parseBinaryToBits(type, binStr) {
  let s = binStr.trim();
  if (s.startsWith("0b") || s.startsWith("0B")) s = s.slice(2);
  if (!/^[01]*$/.test(s)) return null;
  if (s.length === 0) return 0n;
  
  let big = BigInt("0b" + s);
  const mask = (1n << BigInt(type.bits)) - 1n;
  return big & mask;
}

function formatIndexes(totalBits) {
  // 高位在左，从 totalBits-1 到 0
  const arr = [];
  for (let i = totalBits - 1; i >= 0; i--) arr.push(i);
  return arr;
}

// 渲染一个类型区块
function renderBlock(type, mount) {
  const totalBits = type.bits;
  
  // 初始值：0
  let stateBits = 0n;
  
  mount.className = `block ${type.key}`;

  const h2 = document.createElement("h2");
  // 如果是自定义类型，添加删除按钮
  if (type.isCustom) {
    const titleContainer = document.createElement("div");
    titleContainer.style.display = "flex";
    titleContainer.style.alignItems = "center";
    titleContainer.style.justifyContent = "space-between";
    
    const titleSpan = document.createElement("span");
    titleSpan.textContent = type.title;
    
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "删除";
    deleteBtn.className = "delete-format";
    deleteBtn.onclick = () => {
      if (confirm(`确定要删除类型 "${type.title}" 吗？`)) {
        CustomTypeManager.removeType(type.key);
        mount.remove();
      }
    };
    
    titleContainer.appendChild(titleSpan);
    titleContainer.appendChild(deleteBtn);
    h2.appendChild(titleContainer);
  } else {
    h2.textContent = type.title;
  }
  mount.appendChild(h2);

  // 索引行
  const idxRow = document.createElement("div");
  idxRow.className = "indexes";
  const idxs = formatIndexes(totalBits);
  idxs.forEach(i => {
    const d = document.createElement("div");
    d.className = "index";
    d.textContent = i;
    idxRow.appendChild(d);
  });
  mount.appendChild(idxRow);

  // 位格行 + hex
  const bitsRow = document.createElement("div");
  bitsRow.className = "bits-row";

  const bitsWrap = document.createElement("div");
  bitsWrap.className = "bits";
 
  const eq = document.createElement("div");
  eq.className = "eq";

  bitsRow.appendChild(bitsWrap);
  bitsRow.appendChild(eq);
  mount.appendChild(bitsRow);

  // 数值解释
  const interpretation = document.createElement("div");
  interpretation.className = "interpretation";
  mount.appendChild(interpretation);

  // 输入框与按钮
  const inputs = document.createElement("div");
  inputs.className = "inputs";
  inputs.style.display = 'flex';
  inputs.style.flexWrap = 'wrap';
  inputs.style.gap = '8px';
  inputs.style.alignItems = 'center';
  inputs.style.alignContent = 'center';

  const hexInput = document.createElement("input");
  hexInput.className = "hex";
  hexInput.placeholder = "0x...";
  hexInput.setAttribute("autocomplete","off");
  
  const binInput = document.createElement("input");
  binInput.className = "bin";
  binInput.placeholder = "0b...";
  binInput.setAttribute("autocomplete","off");
  
  const decInput = document.createElement("input");
  decInput.className = "dec";
  decInput.placeholder = "decimal";
  decInput.setAttribute("autocomplete","off");
  
  // 输入控件样式
  [hexInput, binInput, decInput].forEach(inp => {
    inp.style.fontFamily = 'var(--mono, ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace)';
    inp.style.fontSize = '14px';
    inp.style.padding = '6px 10px';
    inp.style.border = '1px solid rgba(0,0,0,0.15)';
    inp.style.borderRadius = '8px';
    inp.style.outline = 'none';
    inp.style.height = '32px';
    inp.style.lineHeight = '20px';
    inp.addEventListener('focus', () => { inp.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.25)'; inp.style.borderColor = 'rgba(59,130,246,0.6)'; });
    inp.addEventListener('blur', () => { inp.style.boxShadow = 'none'; inp.style.borderColor = 'rgba(0,0,0,0.15)'; });
  });
  
  inputs.append(hexInput, binInput, decInput);
  
  // 特殊值按钮区
  const specials = document.createElement("div");
  specials.className = "specials-bar";
  specials.style.display = 'flex';
  specials.style.flexWrap = 'wrap';
  specials.style.marginTop = '0';
  specials.style.gap = '6px';
  inputs.appendChild(specials);
  mount.appendChild(inputs);

  function setFromNumber(num) {
    hexInput._suspend = true;
    binInput._suspend = true;
    decInput._suspend = true;
    stateBits = encodeFromNumber(type, num);
    refreshFromBits();
    hexInput._suspend = false;
    binInput._suspend = false;
    decInput._suspend = false;
  }

  function makeBtn(text, onClick) {
    const b = document.createElement("button");
    b.textContent = text;
    b.addEventListener("click", onClick);
    b.classList.add("sv-btn");
    return b;
  }

  // 优化的特殊值按钮生成逻辑
  function generateSpecialValueButtons(type, specialsContainer, setFromNumberFunc) {
    // 基础值按钮
    specialsContainer.appendChild(makeBtn("0", () => setFromNumberFunc(0)));
    specialsContainer.appendChild(makeBtn("1", () => setFromNumberFunc(1)));
    if (type.signed) {
      specialsContainer.appendChild(makeBtn("-1", () => setFromNumberFunc(-1)));
    }
    
    // 计算类型范围
    const maxUnsigned = (1n << BigInt(type.bits)) - 1n;
    let maxSigned, minSigned;
    if (type.signed) {
      maxSigned = (1n << BigInt(type.bits - 1)) - 1n;
      minSigned = -(1n << BigInt(type.bits - 1));
    }
    
    // 2的幂次值（根据位宽和类型自适应）
    if (type.bits >= 2) {
      if (!type.signed || 2 <= maxSigned) {
        specialsContainer.appendChild(makeBtn("2", () => setFromNumberFunc(2)));
      }
    }
    if (type.bits >= 3) {
      if (!type.signed || 4 <= maxSigned) {
        specialsContainer.appendChild(makeBtn("4", () => setFromNumberFunc(4)));
      }
    }
    if (type.bits >= 4) {
      if (!type.signed || 8 <= maxSigned) {
        specialsContainer.appendChild(makeBtn("8", () => setFromNumberFunc(8)));
      }
    }
    if (type.bits >= 5) {
      if (!type.signed || 16 <= maxSigned) {
        specialsContainer.appendChild(makeBtn("16", () => setFromNumberFunc(16)));
      }
    }
    if (type.bits >= 7) {
      if (!type.signed || 64 <= maxSigned) {
        specialsContainer.appendChild(makeBtn("64", () => setFromNumberFunc(64)));
      }
    }
    if (type.bits >= 8) {
      if (!type.signed || 128 <= maxSigned) {
        specialsContainer.appendChild(makeBtn("128", () => setFromNumberFunc(128)));
      }
    }
    if (type.bits >= 9) {
      if (!type.signed || 256 <= maxSigned) {
        specialsContainer.appendChild(makeBtn("256", () => setFromNumberFunc(256)));
      }
    }
    if (type.bits >= 10) {
      if (!type.signed || 512 <= maxSigned) {
        specialsContainer.appendChild(makeBtn("512", () => setFromNumberFunc(512)));
      }
    }
    if (type.bits >= 11) {
      if (!type.signed || 1024 <= maxSigned) {
        specialsContainer.appendChild(makeBtn("1024", () => setFromNumberFunc(1024)));
      }
    }
    if (type.bits >= 12) {
      if (!type.signed || 2048 <= maxSigned) {
        specialsContainer.appendChild(makeBtn("2048", () => setFromNumberFunc(2048)));
      }
    }
    if (type.bits >= 13) {
      if (!type.signed || 4096 <= maxSigned) {
        specialsContainer.appendChild(makeBtn("4096", () => setFromNumberFunc(4096)));
      }
    }
    if (type.bits >= 14) {
      if (!type.signed || 8192 <= maxSigned) {
        specialsContainer.appendChild(makeBtn("8192", () => setFromNumberFunc(8192)));
      }
    }
    if (type.bits >= 15) {
      if (!type.signed || 16384 <= maxSigned) {
        specialsContainer.appendChild(makeBtn("16384", () => setFromNumberFunc(16384)));
      }
    }
    if (type.bits >= 16) {
      if (!type.signed || 32768 <= maxSigned) {
        specialsContainer.appendChild(makeBtn("32768", () => setFromNumberFunc(32768)));
      }
    }
    if (type.bits >= 17) {
      if (!type.signed || 65536 <= maxSigned) {
        specialsContainer.appendChild(makeBtn("65536", () => setFromNumberFunc(65536)));
      }
    }
    
    // 位模式测试值（根据类型和位宽自适应）
    if (type.bits >= 8) {
      // 0x55 (85) - 在所有8位及以上类型中都有效
      specialsContainer.appendChild(makeBtn("0x55", () => setFromNumberFunc(0x55)));
      
      // 0xAA (170) - 只在无符号8位或有符号更高位中有效
      if (!type.signed || type.bits > 8) {
        specialsContainer.appendChild(makeBtn("0xAA", () => setFromNumberFunc(0xAA)));
      }
      
      // 0xFF (255) - 只在无符号8位或有符号更高位中有效
      if (!type.signed || type.bits > 8) {
        specialsContainer.appendChild(makeBtn("0xFF", () => setFromNumberFunc(0xFF)));
      }
    }
    if (type.bits >= 16) {
      // 0x5555 (21845) - 在所有16位及以上类型中都有效
      if (!type.signed || 21845 <= maxSigned) {
        specialsContainer.appendChild(makeBtn("0x5555", () => setFromNumberFunc(0x5555)));
      }
      
      // 0xAAAA (43690) - 只在无符号16位或有符号更高位中有效
      if (!type.signed || type.bits > 16 || 43690 <= maxSigned) {
        specialsContainer.appendChild(makeBtn("0xAAAA", () => setFromNumberFunc(0xAAAA)));
      }
      
      // 0xFFFF (65535) - 只在无符号16位或有符号更高位中有效
      if (!type.signed || type.bits > 16 || 65535 <= maxSigned) {
        specialsContainer.appendChild(makeBtn("0xFFFF", () => setFromNumberFunc(0xFFFF)));
      }
    }
    if (type.bits >= 32) {
      // 0x55555555 (1431655765) - 在所有32位及以上类型中都有效
      if (!type.signed || 1431655765 <= maxSigned) {
        specialsContainer.appendChild(makeBtn("0x55555555", () => setFromNumberFunc(0x55555555)));
      }
      
      // 0xAAAAAAAA (2863311530) - 只在无符号32位或有符号更高位中有效
      if (!type.signed || type.bits > 32 || 2863311530 <= maxSigned) {
        specialsContainer.appendChild(makeBtn("0xAAAAAAAA", () => setFromNumberFunc(0xAAAAAAAA)));
      }
      
      // 0xFFFFFFFF (4294967295) - 只在无符号32位或有符号更高位中有效
      if (!type.signed || type.bits > 32 || 4294967295 <= maxSigned) {
        specialsContainer.appendChild(makeBtn("0xFFFFFFFF", () => setFromNumberFunc(0xFFFFFFFF)));
      }
    }
    if (type.bits >= 64) {
      // 64位模式值
      const pattern55 = 0x5555555555555555n;
      const patternAA = 0xAAAAAAAAAAAAAAAAn;
      const patternFF = 0xFFFFFFFFFFFFFFFFn;
      
      specialsContainer.appendChild(makeBtn("0x5555555555555555", () => setFromNumberFunc(pattern55)));
      if (!type.signed) {
        specialsContainer.appendChild(makeBtn("0xAAAAAAAAAAAAAAAA", () => setFromNumberFunc(patternAA)));
        specialsContainer.appendChild(makeBtn("0xFFFFFFFFFFFFFFFF", () => setFromNumberFunc(patternFF)));
      }
    }
    
    // 类型特定值
    if (type.bits === 8) {
      if (type.signed) {
        specialsContainer.appendChild(makeBtn("-128", () => setFromNumberFunc(-128)));
        specialsContainer.appendChild(makeBtn("127", () => setFromNumberFunc(127)));
      }
      if (!type.signed) {
        specialsContainer.appendChild(makeBtn("255", () => setFromNumberFunc(255)));
      }
    } else if (type.bits === 16) {
      if (type.signed) {
        specialsContainer.appendChild(makeBtn("-32768", () => setFromNumberFunc(-32768)));
        specialsContainer.appendChild(makeBtn("32767", () => setFromNumberFunc(32767)));
      }
      if (!type.signed) {
        specialsContainer.appendChild(makeBtn("65535", () => setFromNumberFunc(65535)));
      }
    } else if (type.bits === 32) {
      if (type.signed) {
        specialsContainer.appendChild(makeBtn("-2147483648", () => setFromNumberFunc(-2147483648)));
        specialsContainer.appendChild(makeBtn("2147483647", () => setFromNumberFunc(2147483647)));
      }
      if (!type.signed) {
        specialsContainer.appendChild(makeBtn("4294967295", () => setFromNumberFunc(4294967295)));
      }
    } else if (type.bits === 64) {
      if (type.signed) {
        specialsContainer.appendChild(makeBtn("-9223372036854775808", () => setFromNumberFunc(-9223372036854775808n)));
        specialsContainer.appendChild(makeBtn("9223372036854775807", () => setFromNumberFunc(9223372036854775807n)));
      }
      if (!type.signed) {
        specialsContainer.appendChild(makeBtn("18446744073709551615", () => setFromNumberFunc(18446744073709551615n)));
      }
    }
    
    // 边界值按钮
    if (type.signed) {
      const max = maxSigned;
      const min = minSigned;
      const mid = max / 2n;
      const quarter = max / 4n;
      
      specialsContainer.appendChild(makeBtn("最大值", () => setFromNumberFunc(max)));
      specialsContainer.appendChild(makeBtn("最小值", () => setFromNumberFunc(min)));
      specialsContainer.appendChild(makeBtn("中间值", () => setFromNumberFunc(mid)));
      specialsContainer.appendChild(makeBtn("1/4值", () => setFromNumberFunc(quarter)));
    } else {
      const max = maxUnsigned;
      const mid = max / 2n;
      const quarter = max / 4n;
      
      specialsContainer.appendChild(makeBtn("最大值", () => setFromNumberFunc(max)));
      specialsContainer.appendChild(makeBtn("中间值", () => setFromNumberFunc(mid)));
      specialsContainer.appendChild(makeBtn("1/4值", () => setFromNumberFunc(quarter)));
    }
  }
  
  // 生成特殊值按钮
  generateSpecialValueButtons(type, specials, setFromNumber);
  
  // 分隔线
  mount.appendChild(document.createElement("hr")).className = "sep";

  // 生成位格 DOM
  const bitElems = [];
  for (let i = totalBits - 1; i >= 0; i--) {
    const el = document.createElement("div");
    el.className = "bit data";  // 所有位都是数据位
    el.dataset.index = String(i);
    bitElems.push(el);
    bitsWrap.appendChild(el);
  }

  function refreshFromBits() {
    // 位文本
    for (let i = 0; i < bitElems.length; i++) {
      const el = bitElems[i];
      const idx = Number(el.dataset.index);
      const bit = Number((stateBits >> BigInt(idx)) & 1n);
      el.textContent = String(bit);
    }

    // 十六进制
    const hexStr = hexFromBits(type, stateBits);
    eq.innerHTML = `${hexStr}`;
    hexInput._suspend = true;
    hexInput.value = hexStr;
    hexInput._suspend = false;

    // 二进制
    const binStr = binaryFromBits(type, stateBits);
    binInput._suspend = true;
    binInput.value = binStr;
    binInput._suspend = false;

    // 数值解释
    const decoded = decodeToNumber(type, stateBits);
    
    let interpretationHTML = '';
    if (decoded.isSigned) {
      interpretationHTML = `
        <div class="value-display">
          <span class="label">有符号:</span> <strong>${decoded.signed.toString()}</strong>
          <span class="label">无符号:</span> <strong>${decoded.unsigned.toString()}</strong>
        </div>
      `;
    } else {
      interpretationHTML = `
        <div class="value-display">
          <span class="label">无符号:</span> <strong>${decoded.unsigned.toString()}</strong>
        </div>
      `;
    }
    
    interpretation.innerHTML = interpretationHTML;
    
    // 十进制输入框
    decInput._suspend = true;
    decInput.value = decoded.isSigned ? decoded.signed.toString() : decoded.unsigned.toString();
    decInput._suspend = false;
  }

  function toggleBitAt(idx) {
    const mask = 1n << BigInt(idx);
    stateBits = stateBits ^ mask;
    refreshFromBits();
  }

  // 位格点击事件
  bitElems.forEach(el => {
    el.addEventListener("click", () => {
      toggleBitAt(Number(el.dataset.index));
    });
  });

  // 十六进制输入处理
  function handleHexCommit() {
    if (hexInput._suspend) return;
    const v = hexInput.value.trim();
    const parsed = parseHexToBits(type, v);
    if (parsed === null) return;
    stateBits = parsed;
    refreshFromBits();
  }
  hexInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); handleHexCommit(); }
  });
  hexInput.addEventListener("blur", handleHexCommit);

  // 二进制输入处理
  function handleBinCommit() {
    if (binInput._suspend) return;
    const v = binInput.value.trim();
    const parsed = parseBinaryToBits(type, v);
    if (parsed === null) return;
    stateBits = parsed;
    refreshFromBits();
  }
  binInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); handleBinCommit(); }
  });
  binInput.addEventListener("blur", handleBinCommit);

  // 十进制输入处理
  function handleDecCommit() {
    if (decInput._suspend) return;
    const s = decInput.value.trim();
    if (s === "") return;
    const num = Number(s);
    if (Number.isNaN(num)) return;
    stateBits = encodeFromNumber(type, num);
    refreshFromBits();
  }
  decInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); handleDecCommit(); }
  });
  decInput.addEventListener("blur", handleDecCommit);

  refreshFromBits();
  
  // 默认值
  hexInput.defaultValue = hexInput.value;
  binInput.defaultValue = binInput.value;
  decInput.defaultValue = decInput.value;
  
  // 快捷键重置
  mount.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === "r" || e.key === "R")) {
      e.preventDefault();
      stateBits = 0n;
      refreshFromBits();
    }
  });
}

// 页面装配
function initTheme() {
  const root = document.documentElement;
  const toggleBtn = document.getElementById("theme-toggle");
  if (!toggleBtn) return;

  const saved = localStorage.getItem("theme");
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  let theme = saved || (prefersDark ? "dark" : (root.getAttribute("data-theme") || "light"));

  function applyTheme(next) {
    root.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
    toggleBtn.textContent = next === "dark" ? "☀️" : "🌙";
    toggleBtn.setAttribute("aria-pressed", String(next === "dark"));
    toggleBtn.title = next === "dark" ? "切换到白天" : "切换到黑夜";
  }

  applyTheme(theme);

  toggleBtn.addEventListener("click", () => {
    theme = (root.getAttribute("data-theme") === "dark") ? "light" : "dark";
    applyTheme(theme);
  });

  if (!saved && window.matchMedia) {
    try {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      mq.addEventListener ? mq.addEventListener("change", (e) => {
        applyTheme(e.matches ? "dark" : "light");
      }) : mq.addListener && mq.addListener((e) => {
        applyTheme(e.matches ? "dark" : "light");
      });
    } catch {}
  }
}

function main() {
  initTheme();

  const blocks = document.getElementById("blocks");
  
  // 创建自定义类型添加界面
  function createCustomTypeSection() {
    const section = document.createElement('div');
    section.className = 'custom-format-section';
    section.innerHTML = `
      <h2>添加自定义整数类型</h2>
      <div class="custom-inputs">
        <div class="input-group">
          <label for="custom-signed">符号性:</label>
          <select id="custom-signed">
            <option value="false">无符号</option>
            <option value="true" selected>有符号</option>
          </select>
        </div>
        <div class="input-group">
          <label for="custom-bits">位数:</label>
          <input type="number" id="custom-bits" min="1" max="128" value="32">
        </div>
        <div class="format-preview">
          <label>类型预览:</label>
          <span id="type-preview-text">signed32 (范围: -2147483648 到 2147483647)</span>
        </div>
        <button id="add-custom-type" class="custom-btn">添加类型</button>
      </div>
    `;
    return section;
  }
  
  // 渲染所有类型区块
  function renderAllTypes() {
    blocks.innerHTML = '';
    
    TYPES.forEach((type, idx) => {
      const host = document.createElement("section");
      host.className = `block ${type.key}`;
      blocks.appendChild(host);
      renderBlock(type, host);
      
      // 在最后一个内置类型后插入自定义类型添加界面
      if (idx === 7) { // ulong是第8个(索引7)
        const customSection = createCustomTypeSection();
        blocks.appendChild(customSection);
        setTimeout(() => initCustomTypeUI(), 0);
      }
    });
  }
  
  // 自定义类型界面事件处理
  function initCustomTypeUI() {
    const signedSelect = document.getElementById('custom-signed');
    const bitsInput = document.getElementById('custom-bits');
    const previewText = document.getElementById('type-preview-text');
    const addBtn = document.getElementById('add-custom-type');
    
    if (!signedSelect || !bitsInput || !previewText || !addBtn) {
      return;
    }
    
    function updatePreview() {
      const signed = signedSelect.value === 'true';
      const bits = parseInt(bitsInput.value) || 1;
      
      const preview = CustomTypeManager.generatePreviewText(bits, signed);
      previewText.textContent = preview;
      
      const validation = CustomTypeManager.validateType(bits, signed);
      addBtn.disabled = !validation.valid;
      
      if (!validation.valid) {
        previewText.style.color = '#dc2626';
        addBtn.title = validation.error;
      } else {
        previewText.style.color = '';
        addBtn.title = '添加这个自定义类型';
      }
    }
    
    signedSelect.addEventListener('change', updatePreview);
    bitsInput.addEventListener('input', updatePreview);
    
    updatePreview();
    
    addBtn.addEventListener('click', () => {
      try {
        const signed = signedSelect.value === 'true';
        const bits = parseInt(bitsInput.value);
        
        const newType = CustomTypeManager.addType(bits, signed);
        renderAllTypes();
        alert(`类型 "${newType.title}" 添加成功！`);
        
      } catch (error) {
        alert('错误: ' + error.message);
      }
    });
    
    [bitsInput].forEach(input => {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !addBtn.disabled) {
          e.preventDefault();
          addBtn.click();
        }
      });
    });
  }
  
  renderAllTypes();
}
 
document.addEventListener("DOMContentLoaded", main);