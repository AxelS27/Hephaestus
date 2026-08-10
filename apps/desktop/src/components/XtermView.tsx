import { useEffect, useRef } from 'react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';

interface XtermViewProps {
  paneId: number;
  paneName: string;
  commandPrompt: string;
  initialLogs?: string[];
  isFocused?: boolean;
  onFocus?: () => void;
}

export function XtermView({
  paneName,
  commandPrompt,
  initialLogs = [],
  isFocused = false,
  onFocus,
}: XtermViewProps) {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermInstance = useRef<Terminal | null>(null);

  useEffect(() => {
    if (!terminalRef.current) return;

    const term = new Terminal({
      theme: {
        background: '#120e16',
        foreground: '#f0e6d2',
        cursor: '#feae34',
        selectionBackground: '#3f3851',
      },
      fontFamily: 'Fira Code, monospace',
      fontSize: 12,
      cursorBlink: true,
      rows: 24,
      cols: 80,
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);

    term.open(terminalRef.current);
    fitAddon.fit();

    // Render initial logs / prompt
    term.writeln(`\x1b[33m${commandPrompt}\x1b[0m$ pi --rpc`);
    term.writeln('\x1b[90m[RPC System initialized] Model: claude-3-7-sonnet\x1b[0m');

    initialLogs.forEach((line) => {
      term.writeln(line);
    });

    term.onData((data) => {
      term.write(data);
    });

    xtermInstance.current = term;

    const handleResize = () => fitAddon.fit();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      term.dispose();
    };
  }, [commandPrompt, initialLogs]);

  return (
    <div
      className={`pane-box ${isFocused ? 'focused' : ''}`}
      onClick={onFocus}
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: '#120e16',
        padding: '0',
        overflow: 'hidden',
      }}
    >
      <div className="pane-header">
        <span>{paneName}</span>
        <span>xterm 80x24</span>
      </div>
      <div
        ref={terminalRef}
        style={{
          flex: 1,
          width: '100%',
          height: 'calc(100% - 24px)',
          padding: '8px',
        }}
      />
    </div>
  );
}
