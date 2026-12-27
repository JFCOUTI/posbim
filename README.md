# posbim

Casa térrea paramétrica que funciona sem internet. Tu mudas uma medida e a planta, o 3D, os quantitativos, as instalações, o IFC e as pranchas em DXF acompanham.

## Usar

Baixa o `index.html` e abre no navegador. Não precisa instalar nada, e nenhum dado sai do aparelho.

Se o repositório for publicado no GitHub Pages, o navegador também oferece instalar como aplicativo, e depois ele abre sem internet.

- **Gerar IFC:** modelo IFC4 com famílias, tipos, quantitativos e sistemas de instalações.
- **Gerar DXF:** pranchas na escala 1:50, com margens, legenda, cotas, quadros e camadas. O desenho está em metros; para imprimir, usa 1 mm = 0,05 unidade.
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
| `src/dxf.js` | grava o DXF (AutoCAD 2000) |
| `src/ifc.js` | grava o IFC4 |
| `src/ui.js`, `src/pagina.html`, `src/estilo.css` | interface |

Precisa só do Node, sem dependências:

```
node montar.js          # junta tudo no index.html
node testes/testa.js    # testa o modelo, o IFC e o DXF
```

Não grava dados de clientes neste repositório: ele é público.
