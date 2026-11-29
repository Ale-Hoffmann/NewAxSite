import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import CloseIcon from "@mui/icons-material/Close";
import InsertDriveFileOutlinedIcon from "@mui/icons-material/InsertDriveFileOutlined";
import type { ArquivoArte } from "@/lib/tipos";

type Props = {
  arquivo: ArquivoArte;
  previa: string | null; // endereço da miniatura (só PNG e JPG), ou null
  onRemover: () => void;
};

// "2,4 MB" ou "350 KB"
export function formatarTamanho(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

// Uma linha da lista de arquivos de um local: miniatura (ou ícone), nome, tamanho e remover.
// SVG, PDF e vetores NUNCA são desenhados na página (podem conter código): só aparece o ícone.
export default function ItemArquivo({ arquivo, previa, onRemover }: Props) {
  return (
    <Box
      component="li"
      sx={{ display: "flex", alignItems: "center", gap: 1.5, p: 1, borderRadius: 2, bgcolor: "background.default" }}
    >
      <Box
        sx={{
          width: 44,
          height: 44,
          flexShrink: 0,
          borderRadius: 1.5,
          overflow: "hidden",
          bgcolor: "action.hover",
          display: "grid",
          placeItems: "center",
          color: "text.secondary",
        }}
      >
        {previa ? (
          // eslint-disable-next-line @next/next/no-img-element -- miniatura local (blob:), o <Image> do Next não serve aqui
          <img src={previa} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <InsertDriveFileOutlinedIcon />
        )}
      </Box>
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography sx={{ fontSize: 14, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {arquivo.nome}
        </Typography>
        <Typography sx={{ fontSize: 13, color: "text.secondary" }}>{formatarTamanho(arquivo.tamanhoBytes)}</Typography>
      </Box>
      <IconButton aria-label={`Remover ${arquivo.nome}`} onClick={onRemover} size="small">
        <CloseIcon fontSize="small" />
      </IconButton>
    </Box>
  );
}
