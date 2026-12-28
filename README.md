# posbim

Casa térrea paramétrica que funciona sem internet. Tu mudas uma medida e a planta, o 3D, os quantitativos, as instalações, o IFC e as pranchas em DXF acompanham.

## Usar

Baixa o `index.html` e abre no navegador. Não precisa instalar nada, e nenhum dado sai do aparelho.

Se o repositório for publicado no GitHub Pages, o navegador também oferece instalar como aplicativo, e depois ele abre sem internet.

- **Gerar IFC:** modelo IFC4 com famílias, tipos, quantitativos e sistemas de instalações.
- **Tema:** automático (segue o aparelho), claro ou escuro. As pranchas ficam sempre em fundo branco, como no papel.
- **Gerar DXF:** pranchas com margens, legenda, cotas, quadros e camadas, em metros. A folha 1 (situação e locação) imprime na escala da locação, escrita na legenda: em 1:100, 1 mm = 0,1 unidade. As outras são em 1:50, com 1 mm = 0,05 unidade. As cotas da folha 1 são linhas e texto, para saírem do mesmo tamanho em qualquer programa.
- **Terreno:** na aba Dados da prancha, um polígono de 3 a 20 vértices, com lados, ângulos, diagonais, confrontantes e recuos. Qualquer medida pode ficar vazia: a prancha sai com `____` e a página diz quantas faltam para fechar a forma.
- **Dados da prancha:** proprietário, endereço, responsável técnico, registro, ART, revisão e o resto da legenda.
- **Salvar medidas** e **Abrir medidas:** levam o projeto para outro aparelho num arquivo JSON.

## Limites

As posições das instalações são uma proposta automática. A aba Normas é uma pré-verificação: o texto das normas da ABNT não foi consultado diretamente, e o que falta conferir está marcado. O resultado não substitui projeto de profissional habilitado com ART, RRT ou TRT.

## Mexer no código

| Arquivo | O que faz |
|---|---|
| `src/model.js` | medidas, paredes, aberturas, telhado, famílias e tipos |
| `src/mep.js` | instalações, dimensionamento e verificação de normas |
| `src/pranchas.js` | plantas, cortes, fachadas, quadros e legenda |
| `src/terreno.js` | situação, locação, recuos e índices |
| `src/dxf.js` | grava o DXF (AutoCAD 2000) |
| `src/ifc.js` | grava o IFC4 |
| `src/ui.js`, `src/pagina.html`, `src/estilo.css` | interface |

Precisa só do Node, sem dependências:

```
node montar.js          # junta tudo no index.html
node testes/testa.js    # testa o modelo, o IFC e o DXF
```

Não grava dados de clientes neste repositório: ele é público.
