import React from 'react';
import Editor from 'react-simple-code-editor';
import { Highlight, themes } from 'prism-react-renderer';

interface CodeEditorProps {
  code: string;
  setCode: (code: string) => void;
  disabled?: boolean;
}

// Define specific font styles to ensure textarea and highlight layer match perfectly
// Using standard system monospace fonts prevents width discrepancies
const FONT_STYLE = {
  fontFamily: '"Menlo", "Consolas", "Monaco", "Liberation Mono", "Lucida Console", monospace',
  fontSize: 14,
  lineHeight: '1.5',
  fontVariantLigatures: 'none', // Critical: Disable ligatures to ensure 1:1 character mapping
  letterSpacing: 0,
};

const CodeEditor: React.FC<CodeEditorProps> = ({ code, setCode, disabled }) => {
  
  const highlight = (code: string) => (
    <Highlight theme={themes.nightOwl} code={code} language="python">
      {({ tokens, getLineProps, getTokenProps }) => (
        <>
          {tokens.map((line, i) => (
            <div {...getLineProps({ line, key: i })} style={{ ...FONT_STYLE }}>
              {/* Line numbers removed to guarantee correct cursor position */}
              {line.map((token, key) => (
                <span {...getTokenProps({ token, key })} />
              ))}
            </div>
          ))}
        </>
      )}
    </Highlight>
  );

  return (
    <div className="relative h-full bg-[#011627] rounded-lg overflow-hidden border border-slate-700 shadow-inner">
      <div className="absolute top-0 left-0 w-full h-full overflow-auto custom-scrollbar">
        <Editor
          value={code}
          onValueChange={setCode}
          highlight={highlight}
          padding={20}
          disabled={disabled}
          className="min-h-full"
          style={{
            ...FONT_STYLE,
            backgroundColor: '#011627',
            minHeight: '100%',
          }}
          textareaClassName="focus:outline-none"
        />
      </div>
    </div>
  );
};

export default CodeEditor;