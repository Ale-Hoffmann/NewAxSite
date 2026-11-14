import Step from "@mui/material/Step";
import StepButton from "@mui/material/StepButton";
import Stepper from "@mui/material/Stepper";

type Props = {
  etapas: string[];
  atual: number;
  // Quais etapas o cliente já pode abrir (as anteriores sempre; as seguintes só se as de antes estiverem completas)
  liberadas: boolean[];
  concluidas: boolean[];
  onIr: (indice: number) => void;
};

// As 3 etapas numeradas do topo do simulador
export default function EtapasNav({ etapas, atual, liberadas, concluidas, onIr }: Props) {
  return (
    <Stepper nonLinear alternativeLabel activeStep={atual} sx={{ py: 1 }}>
      {etapas.map((nome, i) => (
        <Step key={nome} completed={concluidas[i] && i < atual} disabled={!liberadas[i]}>
          <StepButton onClick={() => onIr(i)} sx={{ "& .MuiStepLabel-label": { fontWeight: 600 } }}>
            {nome}
          </StepButton>
        </Step>
      ))}
    </Stepper>
  );
}
