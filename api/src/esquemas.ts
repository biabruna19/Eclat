// Validação do que chega na API (corpo e parâmetros), com mensagens em português.
// Se algo não bater, o Zod lança um erro e o tratarErros devolve 400 com a lista de campos.
import { z } from 'zod';
import { ARO, FONTES_GRAVACAO, LIMITE_GRAVACAO } from './regras.ts';

const texto = (nome: string, max = 120) =>
  z.string({ error: `${nome} é obrigatório.` }).trim().min(1, `${nome} é obrigatório.`).max(max, `${nome} pode ter no máximo ${max} caracteres.`);

export const email = z.email('E-mail inválido.').trim().toLowerCase();
export const senha = z.string({ error: 'Senha é obrigatória.' }).min(6, 'A senha precisa ter pelo menos 6 caracteres.').max(72);

export const cadastro = z.object({
  nome: texto('Nome', 80),
  email,
  senha,
  telefone: z.string().trim().max(20).optional(),
});

export const login = z.object({ email, senha: z.string({ error: 'Senha é obrigatória.' }).min(1, 'Senha é obrigatória.') });

export const endereco = z.object({
  cep: z.string().trim().regex(/^\d{5}-?\d{3}$/, 'CEP deve ter 8 números.'),
  rua: texto('Rua'),
  numero: texto('Número', 10),
  complemento: z.string().trim().max(60).optional().default(''),
  bairro: texto('Bairro', 60),
  cidade: texto('Cidade', 60),
  uf: z.string().trim().length(2, 'UF deve ter 2 letras.').transform((v) => v.toUpperCase()),
});

export const atualizarConta = z.object({
  nome: texto('Nome', 80).optional(),
  telefone: z.string().trim().max(20).optional(),
  endereco: endereco.optional(),
});

const linha = z.enum(['prata', 'dourado']).transform((l) => (l === 'prata' ? 'PRATA' : 'DOURADO') as 'PRATA' | 'DOURADO');

export const filtrosProdutos = z.object({
  categoria: z.string().trim().optional(),
  linha: linha.optional(),
  busca: z.string().trim().max(60).optional(),
  ordem: z.enum(['destaques', 'menor', 'maior', 'nome']).default('destaques'),
  disponiveis: z.enum(['true', 'false']).optional().transform((v) => v === 'true'),
  pagina: z.coerce.number().int().min(1).default(1),
  porPagina: z.coerce.number().int().min(1).max(60).default(24),
});

export const consultaFrete = z.object({
  cep: z.string().trim().regex(/^\d{5}-?\d{3}$/, 'CEP deve ter 8 números.'),
  subtotalCentavos: z.coerce.number().int().min(0).default(0),
});

export const novoPedido = z.object({
  itens: z
    .array(
      z.object({
        produtoId: texto('Produto'),
        quantidade: z.number().int().min(1, 'Quantidade mínima é 1.').max(10, 'Máximo de 10 unidades por item.'),
        tamanho: z.number().int().min(ARO.min).max(ARO.max, `O aro vai de ${ARO.min} a ${ARO.max}.`).optional(),
        gravacao: z
          .object({
            texto: z.string().trim().min(1, 'Escreva o texto da gravação.').max(LIMITE_GRAVACAO, `A gravação tem no máximo ${LIMITE_GRAVACAO} caracteres.`),
            fonte: z.enum(FONTES_GRAVACAO).default('classica'),
          })
          .optional(),
      }),
    )
    .min(1, 'A sacola está vazia.')
    .max(30),
  cupom: z.string().trim().toUpperCase().optional(),
  pagamento: z.object({
    forma: z.enum(['PIX', 'BOLETO', 'CARTAO']),
    parcelas: z.number().int().min(1).max(10).default(1),
  }),
  entrega: z.enum(['NORMAL', 'EXPRESSA']).default('NORMAL'),
  endereco,
  presente: z
    .object({
      para: z.string().trim().max(40).optional().default(''),
      mensagem: z.string().trim().max(200).optional().default(''),
      semPreco: z.boolean().default(true),
    })
    .optional(),
});

const statusPedido = z.enum(['AGUARDANDO', 'APROVADO', 'SEPARACAO', 'ENVIADO', 'ENTREGUE', 'CANCELADO']);

export const mudarStatus = z.object({ status: statusPedido });

export const filtrosPedidosAdmin = z.object({
  status: statusPedido.optional(),
  busca: z.string().trim().max(60).optional(),
  pagina: z.coerce.number().int().min(1).default(1),
  porPagina: z.coerce.number().int().min(1).max(100).default(20),
});

const camposProduto = {
  id: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]{3,80}$/, 'O código usa só letras minúsculas, números e hífen (ex.: aneis-dourado-aurora).'),
  nome: texto('Nome', 60),
  descricao: texto('Descrição', 300),
  precoCentavos: z.number().int().min(100, 'Preço mínimo é R$ 1,00.').max(10_000_000),
  img: texto('Imagem', 300),
  categoria: texto('Categoria', 30),
  linha,
};
const estoque = z.number().int().min(0).max(9999);

// cadastro: estoque começa em 0 se não vier
export const produtoAdmin = z.object({ ...camposProduto, estoque: estoque.default(0) });

// edição: tudo opcional e SEM valores padrão (senão campos não enviados seriam zerados)
export const editarProduto = z.object({ ...camposProduto, estoque, ativo: z.boolean() }).omit({ id: true }).partial();

export const ajustarEstoque = z
  .object({
    estoque: z.number().int().min(0).max(9999).optional(),
    ajuste: z.number().int().min(-9999).max(9999).optional(),
  })
  .refine((v) => (v.estoque === undefined) !== (v.ajuste === undefined), 'Envie "estoque" (valor final) ou "ajuste" (somar/subtrair), não os dois.');
