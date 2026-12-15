import { useState } from "react";

type CampoPasswordProps = {
  id: string;
  etiqueta: string;
  valor: string;
  onChange: (valor: string) => void;
  autoComplete: string;
  error?: string;
};

const claseInput =
  "w-full rounded-lg border border-gray-400 p-2 pr-20 text-sm text-gray-800";

const CampoPassword = ({
  id,
  etiqueta,
  valor,
  onChange,
  autoComplete,
  error,
}: CampoPasswordProps) => {
  const [ver, setVer] = useState(false);

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs text-gray-700 font-medium">
        {etiqueta}
      </label>

      <div className="relative">
        <input
          id={id}
          type={ver ? "text" : "password"}
          autoComplete={autoComplete}
          value={valor}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={claseInput}
        />
        <button
          type="button"
          onClick={() => setVer(!ver)}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-gray-500 hover:text-gray-800 px-2 py-1"
        >
          {ver ? "Ocultar" : "Mostrar"}
        </button>
      </div>

      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
};

export default CampoPassword;