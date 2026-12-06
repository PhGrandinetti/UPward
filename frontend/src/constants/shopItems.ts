import { Clock, Gift, SkipForward, Star, type LucideIcon } from "lucide-react";

/** Item da loja demonstrativa. */
export interface ShopItem {
  id: string;
  title: string;
  description: string;
  price: number; // em Coins
  icon: LucideIcon; // ilustração do item (HU06)
}

/**
 * Itens ilustrativos da loja (RN14): não há compra nem resgate no MVP.
 *
 * Estrutura de dados: lista de objetos tipados (`ShopItem`).
 * Motivo da escolha: o catálogo é pequeno, estático e igual para todos os
 * usuários, então não justifica tabela no banco nem endpoint. O ícone é um
 * componente da biblioteca lucide-react, dispensando arquivos de imagem e
 * herdando a cor do tema.
 * Papel: fonte de dados da tela Shop. Para mudar a loja, basta editar esta lista.
 */
export const SHOP_ITEMS: ShopItem[] = [
  {
    id: "skip-task",
    title: "Pular uma tarefa",
    description: "Use para ignorar uma tarefa do dia",
    price: 50,
    icon: SkipForward,
  },
  {
    id: "extra-leisure",
    title: "1 hora extra de lazer",
    description: "Reserve um tempo extra para você",
    price: 100,
    icon: Star,
  },
  {
    id: "custom-reward",
    title: "Recompensa Personalizada",
    description: "Crie sua própria recompensa",
    price: 150,
    icon: Gift,
  },
  {
    id: "short-break",
    title: "Descanso de 30 minutos",
    description: "Faça uma pausa rápida e sem culpa",
    price: 75,
    icon: Clock,
  },
];
