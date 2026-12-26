/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · mintvm.mjs
   MintVM: a tiny stack machine with a two-pass assembler.
   ═══════════════════════════════════════════════════════════════ */

export const VM_OPS = new Set([
  'PUSH', 'POP', 'DUP', 'SWAP',
  'ADD', 'SUB', 'MUL', 'DIV', 'MOD',
  'PRINT', 'JMP', 'JZ', 'JNZ',
  'LOAD', 'STORE', 'HALT',
]);

export const VM_DEMO = `; MintVM · the first 10 Fibonacci numbers
PUSH 0
STORE 0        ; a
PUSH 1
STORE 1        ; b
PUSH 10
STORE 2        ; count

loop:
  LOAD 2
  JZ done
  LOAD 0
  PRINT
  LOAD 0
  LOAD 1
  ADD
  STORE 3      ; temp = a + b
  LOAD 1
  STORE 0      ; a = b
  LOAD 3
  STORE 1      ; b = temp
  LOAD 2
  PUSH 1
  SUB
  STORE 2      ; count = count - 1
  JMP loop

done:
HALT
`;

export class MintVM {
  constructor() {
    this.runs = 0;
    this.last = null;
  }

  assemble(source) {
    const instructions = [];
    const labels = new Map();
    String(source).split(/\r?\n/).forEach((raw, idx) => {
      const line = raw.split(';')[0].trim();
      if (!line) return;
      if (line.endsWith(':')) {
        const label = line.slice(0, -1).trim();
        if (!label) throw new Error(`line ${idx + 1}: empty label`);
        if (labels.has(label)) throw new Error(`line ${idx + 1}: duplicate label “${label}”`);
        labels.set(label, instructions.length);
        return;
      }
      const parts = line.replace(/,/g, ' ').split(/\s+/);
      const op = parts.shift().toUpperCase();
      if (!VM_OPS.has(op)) throw new Error(`line ${idx + 1}: unknown instruction “${op}”`);
      instructions.push({ op, args: parts, line: idx + 1 });
    });
    return { instructions, labels };
  }

  run(source, { maxSteps = 20000 } = {}) {
    const { instructions, labels } = this.assemble(source);
    const stack = [];
    const memory = new Array(64).fill(0);
    const output = [];
    let pc = 0;
    let steps = 0;
    let halted = false;

    const pop = () => {
      if (!stack.length) throw new Error('stack underflow');
      return stack.pop();
    };
    const need = (n) => { if (stack.length < n) throw new Error('stack underflow'); };
    const jump = (label) => {
      if (!labels.has(label)) throw new Error(`unknown label “${label}”`);
      pc = labels.get(label);
    };
    const addr = (value) => {
      const n = Number(value);
      if (!Number.isInteger(n) || n < 0 || n >= memory.length) throw new Error(`invalid memory address “${value}”`);
      return n;
    };

    while (pc < instructions.length && steps < maxSteps) {
      const ins = instructions[pc++];
      steps++;
      try {
        switch (ins.op) {
          case 'PUSH': {
            const n = Number(ins.args[0]);
            if (!Number.isFinite(n)) throw new Error(`PUSH needs a number, got “${ins.args[0] ?? ''}”`);
            stack.push(n);
            break;
          }
          case 'POP': pop(); break;
          case 'DUP': need(1); stack.push(stack[stack.length - 1]); break;
          case 'SWAP': {
            need(2);
            const b = stack.pop();
            const a = stack.pop();
            stack.push(b, a);
            break;
          }
          case 'ADD': case 'SUB': case 'MUL': case 'DIV': case 'MOD': {
            need(2);
            const b = pop();
            const a = pop();
            if ((ins.op === 'DIV' || ins.op === 'MOD') && b === 0) throw new Error('division by zero');
            const value = ins.op === 'ADD' ? a + b
              : ins.op === 'SUB' ? a - b
                : ins.op === 'MUL' ? a * b
                  : ins.op === 'DIV' ? a / b
                    : a % b;
            stack.push(value);
            break;
          }
          case 'PRINT': output.push(String(pop())); break;
          case 'JMP': jump(ins.args[0]); break;
          case 'JZ': if (pop() === 0) jump(ins.args[0]); break;
          case 'JNZ': if (pop() !== 0) jump(ins.args[0]); break;
          case 'LOAD': stack.push(memory[addr(ins.args[0])]); break;
          case 'STORE': memory[addr(ins.args[0])] = pop(); break;
          case 'HALT': halted = true; pc = instructions.length; break;
          default: throw new Error(`unhandled instruction ${ins.op}`);
        }
      } catch (err) {
        throw new Error(`line ${ins.line}: ${err.message}`);
      }
      if (stack.length > 1024) throw new Error('MintVM: stack limit reached');
    }

    if (steps >= maxSteps) throw new Error(`MintVM: step limit reached (${maxSteps})`);
    this.runs++;
    this.last = { output, stack, memory, steps, halted, instructions: instructions.length };
    return this.last;
  }

  runDemo() { return this.run(VM_DEMO); }
}
