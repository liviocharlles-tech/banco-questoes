if(typeof window==="undefined")global.window={};
/* Classificador de conteúdo por palavras-chave (puro, sem DOM) */
(function(){
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const R=(re,w)=>({re:new RegExp(re,'g'),w:w||1});
const RULES={
'Análise combinatória e contagem':[R('anagrama',4),R('permut',3),R('arranjo',3),R('combinac',3),R('fatorial',3),R('de quantas (maneiras|formas)|de quantos modos',4),R('principio fundamental|principio multiplicativo',4),R('comissao',2),R('formas distintas|maneiras distintas',3),R('senha',2),R('binomio de newton',3),R('\\bc\\s*\\(\\s*\\d',2),R('quantos numeros .{0,40}(algarismos|distintos)',3)],
'Conjuntos e conjuntos numéricos':[R('conjunto',3),R('uniao|intersecao',3),R('diagrama de venn|venn',4),R('subconjunto',3),R('pertence',2),R('numeros (naturais|inteiros|racionais|irracionais)|conjuntos numericos',3),R('intervalo',2),R('n\\s*\\(\\s*[a-z]',2),R('\\bpesquisa.{0,60}(gostam|preferem|assistem|leem)',2)],
'Estatística: média, moda e mediana':[R('media aritmetica|media ponderada|\\bmedia\\b',3),R('\\bmoda\\b',4),R('mediana',4),R('desvio.padrao|variancia',4),R('histograma|grafico de (barras|setores|colunas)',3),R('frequencia',3),R('amostra',2),R('tabela',1),R('estatistic',3),R('quartil|percentil',3)],
'Expressões algébricas, equações e inequações':[R('equacao|equacoes',2),R('inequacao|inequacoes',3),R('expressao',2),R('simplific',2),R('fatora',2),R('produtos? notave',3),R('valor de x\\b',1),R('modulo',1),R('raizes? (da|de) equacao',2),R('\\bx\\s*\\+\\s*y\\b',1),R('\\(\\s*a\\s*[+-]\\s*b\\s*\\)\\s*2',2)],
'Funções (afim, quadrática e conceito)':[R('funcao|funcoes',3),R('f\\s*\\(\\s*x\\s*\\)',3),R('parabola',3),R('vertice',2),R('dominio|contradominio',3),R('funcao (afim|quadratica|do (1|2)o? grau)',4),R('maximo|minimo',1),R('grafico da funcao',3),R('coeficiente (angular|linear)',1)],
'Funções exponenciais e logarítmicas':[R('logaritm|\\blog\\b|\\blog\\s*[_(]|\\bln\\b',4),R('exponencial',4),R('meia.vida|decaimento',3),R('crescimento (exponencial|populacional)',3),R('\\be\\^|\\d\\^x|\\^\\{?x',2)],
'Geometria analítica: reta, circunferência e cônicas':[R('ponto medio',3),R('distancia entre (dois )?pontos',4),R('coeficiente angular|inclinacao',3),R('equacao (da|de uma) (reta|circunferencia)|equacao reduzida|equacao geral',4),R('plano cartesiano',3),R('elipse|hiperbole|conica',4),R('baricentro',3),R('\\([-\\d]+\\s*,\\s*[-\\d]+\\)',1),R('circunferencia',1),R('retas? (paralela|perpendicular)',3),R('geometria analitica',5)],
'Geometria espacial (volume e sólidos)':[R('\\bcubo\\b',3),R('esfera',3),R('cilindro',3),R('\\bcone\\b',3),R('prisma',3),R('piramide',3),R('volume',3),R('poliedro',3),R('tronco de',3),R('paralelepipedo',3),R('area (lateral|total)',2),R('aresta',3),R('litros|capacidade|reservatorio|caixa.d.agua',2),R('\\bsolido',2)],
'Geometria plana (polígonos, área e perímetro)':[R('triangulo',3),R('quadrado',2),R('retangulo',2),R('losango',3),R('trapezio',3),R('circulo',2),R('\\barea\\b',2),R('perimetro',3),R('angulo',2),R('poligono|hexagono|pentagono|octogono',3),R('pitagoras',3),R('semelhanca|semelhantes',2),R('tales',3),R('inscrit|circunscrit',2),R('apotema',3),R('setor circular',3),R('diagonal',1),R('terreno|piso|azulejo',1),R('hipotenusa|catetos?',3)],
'Matemática financeira':[R('juros?\\b|juros simples|juros compostos',4),R('montante',4),R('\\bcapital\\b',3),R('financiamento|prestac',3),R('taxa de juros',4),R('desconto (simples|composto|comercial)',3),R('investiu|aplicou|aplicacao|rendimento|poupanca',2),R('parcelas?',1)],
'Matrizes e determinantes':[R('matriz|matrizes',4),R('determinante',4),R('transposta',3),R('matriz inversa',4)],
'Números complexos':[R('numeros? complexos?|\\bcomplexo',4),R('unidade imaginaria|imaginari',4),R('\\bi\\s*\\^|i\\s*2\\b',1),R('forma trigonometrica|argumento de z|modulo de z|\\bz\\s*=',2),R('conjugado',3)],
'Números: MMC, MDC e divisibilidade':[R('\\bmmc\\b|minimo multiplo',5),R('\\bmdc\\b|maximo divisor',5),R('divisor|divisivel|divisibilidade',3),R('multiplo',3),R('numeros? primos?|\\bprimo',3),R('algarismo',2),R('resto da divisao',1),R('de .{0,15} em .{0,15} (dias|horas|minutos)',2)],
'Polinômios':[R('polinomio',5),R('grau do polinomio',3),R('teorema do resto|briot|ruffini',4),R('raizes do polinomio',3),R('\\bp\\s*\\(\\s*x\\s*\\)|\\bq\\s*\\(\\s*x\\s*\\)',3),R('divisao de polinomios',4)],
'Porcentagem, taxas e índices':[R('porcentagem|por cento',4),R('%',2),R('aumento|acrescimo|reajuste',2),R('desconto',2),R('inflacao|indice',2),R('taxa percentual|taxa de',2)],
'Potenciação, radiciação e notação científica':[R('notacao cientifica',5),R('potencia|potenciacao',3),R('radiciacao|radical|radicais',3),R('raiz (quadrada|cubica)',3),R('expoente',2),R('racionaliz',3),R('10\\s*\\^',2)],
'Probabilidade':[R('probabilidade',5),R('chance',2),R('sorteio|sortead|sorteia',3),R('\\bdado\\b|\\bdados\\b|moeda',3),R('evento|espaco amostral',3),R('aleatoriamente|ao acaso',3),R('urna',2)],
'Progressão aritmética (PA)':[R('progressao aritmetica',6),R('\\bpa\\b',3),R('razao da pa|razao r\\b',1),R('termo geral',1),R('soma dos \\w+ primeiros',1)],
'Progressão geométrica (PG)':[R('progressao geometrica',6),R('\\bpg\\b',3),R('razao q\\b',1)],
'Raciocínio lógico e sequências':[R('sequencia',3),R('padrao',2),R('logic',3),R('proposicao|proposicoes',3),R('verdadeir|falso',1),R('negacao',3),R('silogismo',4),R('proximo termo|proxima figura|figura seguinte',3),R('quem (e|foi|esta)|charada|quantos (anos|irmaos)',1)],
'Razão, proporção e regra de três':[R('regra de tres',6),R('proporcao|proporcional|proporcionais',3),R('\\brazao\\b',2),R('escala',3),R('grandezas?',2),R('diretamente|inversamente',3),R('velocidade media',2)],
'Sistemas lineares':[R('sistema linear|sistemas lineares',6),R('sistema de equacoes|sistema de duas|sistema de tres',4),R('escalonamento|cramer',4),R('sistema (possivel|impossivel|determinado|indeterminado)',4)],
'Trigonometria':[R('\\bsen\\b|\\bseno\\b|\\bcos\\b|cosseno|\\btg\\b|tangente',3),R('trigonometri',4),R('ciclo trigonometrico',4),R('radianos?|\\brad\\b',3),R('lei dos (senos|cossenos)',5),R('\\barco\\b',1),R('sen\\s*\\(|cos\\s*\\(',3)]
};
function score(t){const n=norm(t),out={};for(const k in RULES){let s=0;for(const r of RULES[k]){r.re.lastIndex=0;const m=n.match(r.re);if(m)s+=r.w*Math.min(2,m.length)}if(s)out[k]=s}return out}
function top(sc){const e=Object.entries(sc).sort((a,b)=>b[1]-a[1]);return e.length?{t:e[0][0],s:e[0][1],s2:e[1]?e[1][1]:0}:null}
window.classifyQ=function(text,file){let r=top(score(text));if(r&&r.s>=3&&r.s>r.s2)return{t:r.t,by:'texto',s:r.s};
 const rf=top(score(file));if(rf&&rf.s>=3&&rf.s>rf.s2&&(!r||r.s<=rf.s2||true)){if(!r||r.s2<=rf.s)return{t:rf.t,by:'arquivo',s:rf.s}}
 if(r&&r.s>=2&&r.s>r.s2)return{t:r.t,by:"texto",s:r.s};return null};window.classifyStrong=function(text,file){const r=top(score(text));if(r&&r.s>=8&&r.s-r.s2>=4)return{t:r.t,s:r.s};return null};
if(typeof module!=='undefined')module.exports=window.classifyQ;
})();
