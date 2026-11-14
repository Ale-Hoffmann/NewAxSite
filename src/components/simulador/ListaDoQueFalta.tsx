import Alert from "@mui/material/Alert";
import AlertTitle from "@mui/material/AlertTitle";
import Box from "@mui/material/Box";

// Mostra o que ainda falta para o cliente avançar de etapa
export default function ListaDoQueFalta({ itens }: { itens: string[] }) {
  if (itens.length === 0) {
    return <Alert severity="success">Tudo certo nesta etapa.</Alert>;
  }
  return (
    <Alert severity="error" role="status">
      <AlertTitle>Para continuar, falta:</AlertTitle>
      <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
        {itens.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </Box>
    </Alert>
  );
}
