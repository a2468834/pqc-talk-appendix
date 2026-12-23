<script setup lang="ts">
import katex from 'katex'
import PqLattice2D from './components/PqLattice2D.vue'
import PqTex from './components/PqTex.vue'

const calibration = katex.renderToString(
  '\\text{1024 位元的成本} \\approx \\text{已知成本} \\times \\frac{L(1024\\ \\text{位元})}{L(\\text{已知位元數})}',
  { displayMode: true, throwOnError: false, strict: false },
)
</script>

<template>
  <div class="pq-page">
    <header class="pq-head">
      <div class="pq-kicker">互動附錄</div>
      <h1>量子電腦何時來，如果它不來，橢圓曲線就安全嗎？</h1>
      <p class="pq-muted">2026/12/23 演講的互動附錄，收錄兩件在投影片上放不下的東西。附錄 B（事實查核表）收錄在簡報 PDF 中。</p>
      <nav class="pq-nav">
        <a href="#a">附錄 A：把 L 值換成真實時間</a>
        <a href="#c">附錄 C：二維格點示範</a>
      </nav>
    </header>

    <main>
      <section id="a" class="pq-sec">
        <h2>附錄 A：用真實紀錄把 L 值換成時間</h2>
        <p>
          L 值像敏捷開發的 story point：它給的是「點數」，不是碼表讀數；真實的分解紀錄則是 velocity。兩者合起來，才換得出時間。
        </p>
        <p>
          直接硬算會錯得離譜：假設每秒 10<sup>9</sup> 步，829 位元的 RSA-250 要約 2,100 萬核心年，實際只花了約 2,700 核心年，高估約 7,700 倍。改用比值，未知的常數就會大致抵消：
        </p>
        <div class="pq-formula" v-html="calibration" />

        <div class="pq-table-wrap">
          <table class="pq-table">
            <thead>
              <tr><th>校準用的紀錄</th><th>實際成本</th><th>L 值的比值</th><th>推估 1024 位元</th></tr>
            </thead>
            <tbody>
              <tr>
                <td>RSA-250，829 位元<br><span class="pq-muted">2020 年 2 月，CPU</span></td>
                <td>約 2,700 核心年 <a href="#src">[1]</a></td>
                <td><PqTex t="$2^{86.77 - 79.12} \approx 200$" /></td>
                <td><strong>約 54 萬核心年</strong></td>
              </tr>
              <tr>
                <td>RSA-260，862 位元<br><span class="pq-muted">2026 年 9 月，GPU</span></td>
                <td>約 13.5 GPU 年 <a href="#src">[2]</a></td>
                <td><PqTex t="$2^{86.77 - 80.49} \approx 78$" /></td>
                <td><strong>約 1,050 GPU 年</strong></td>
              </tr>
            </tbody>
          </table>
        </div>

        <ul>
          <li>RSA-260 的作者自己也推估 1024 位元要 77.9 倍的計算量，約 1,050 GPU 年，與上表相符。</li>
          <li>再驗證一次：由 RSA-260 推估 896 位元，<PqTex t="$13.5 \times 2.59 \approx 35$" /> GPU 年；2026 年 9 月的實際紀錄約 30 GPU 年 <a href="#src">[3]</a>，團隊與程式都不同，仍相當接近。</li>
          <li>RSA-260 幾乎沒有演算法上的進展，成本下降靠的是 GPU 實作：L 值沒變，變的是 velocity。</li>
        </ul>
        <p class="pq-callout">
          結論：以 2026 年的 GPU 實作，分解 1024 位元的 RSA 約在 1,000 GPU 年的等級。這是外推，不是實測；截至 2026 年 11 月下旬，RSA-1024 尚未被分解 <a href="#src">[4]</a>。
        </p>

        <ol id="src" class="pq-src">
          <li>Boudot et al., RSA-250 factorization announcement (2020-02-28): <a href="https://caramba.loria.fr/rsa250.txt">caramba.loria.fr/rsa250.txt</a>；核心年以 2.1 GHz Intel Xeon Gold 6130 為準。</li>
          <li>Eric Lu, RSA-260 factorization report (2026-09-09): <a href="https://cognition.com/blog/factoring-rsa-260">cognition.com/blog/factoring-rsa-260</a></li>
          <li>Stephen A. Weis, RSA-896 (2026-09-19): <a href="https://saweis.net/posts/rsa-896.html">saweis.net/posts/rsa-896.html</a>；成本數字轉引自 [4]。</li>
          <li>Wikipedia, RSA numbers (2026-11-23 revision): <a href="https://en.wikipedia.org/wiki/RSA_numbers">en.wikipedia.org/wiki/RSA_numbers</a></li>
        </ol>
        <p class="pq-note">L 值皆由定義式計算，o(1) 取 0；數字整理自講者的 L-notation 講義。</p>
      </section>

      <section id="c" class="pq-sec">
        <h2>附錄 C：二維格點示範（approx-SVP）</h2>
        <p>
          格（lattice）是一片規則排列、無限延伸的點。<strong>approx-SVP</strong>：給你一組「生成格點的方向」（基底），找出一個離原點夠近的格點——不必是最近的，只要在最近距離的 γ 倍以內就算數。
        </p>
        <p>
          同一片格點有無數組基底。<strong>好用基底</strong>（文獻稱 good basis，好基底）又短、又接近互相垂直；<strong>難用基底</strong>（文獻稱 bad basis，壞基底）又長、又幾乎平行。在格密碼的直覺模型裡，難用基底公開當作公鑰，好用基底由私鑰持有者保管。
        </p>

        <PqLattice2D class="pq-demo" />

        <h3>怎麼玩</h3>
        <ol class="pq-steps">
          <li><b>按「好用基底」。</b>兩個基底向量又短又接近垂直。灰點是格點，橘色虛線是最短的非零向量，淡綠色的圓是「最短長度的 γ 倍」範圍：approx-SVP 只要求找到圓內任何一個非零格點。拖動右側的 γ 可以放寬或收緊這個範圍。</li>
          <li><b>按「難用基底（同一個格）」。</b>格點還是同一片，但畫面把它們藏了起來，只留下兩個又長又幾乎平行的向量。先別急著揭曉：只看這兩個向量，你猜得出最短向量在哪裡嗎？</li>
          <li><b>按「揭曉最短向量」。</b>答案是 1·b₁ − 2·b₂。它不是任何一個基底向量，而是要靠兩者的組合才湊得出來；從基底本身看不出來。</li>
          <li><b>按「化簡基底」。</b>動畫會一步步把較長的向量減掉較短向量的整數倍，幾步之後就回到又短又接近垂直的基底。二維很容易化簡；但到了幾百維，已知最好的化簡方法也只能得到「還算短」的向量，這正是格密碼仰賴的困難度。</li>
        </ol>
        <p class="pq-note">也可以直接拖動 b₁、b₂ 的端點，自己換一組基底試試。</p>
      </section>
    </main>
  </div>
</template>

<style scoped>
.pq-page {
  max-width: 880px;
  margin: 0 auto;
  padding: 48px 16px 80px;
}

.pq-head {
  border-bottom: 3px solid var(--pq-ink);
  padding-bottom: 20px;
}

.pq-kicker {
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  color: var(--pq-primary);
}

h1 {
  margin: 0.3rem 0 0.6rem;
  font-size: clamp(1.5rem, 4vw, 2.1rem);
  line-height: 1.35;
}

.pq-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
}

.pq-nav a {
  padding: 0.2rem 0.8rem;
  border: 1px solid var(--pq-primary);
  border-radius: 999px;
  color: var(--pq-primary);
  text-decoration: none;
  font-size: 0.9rem;
}

.pq-nav a:hover {
  background: var(--pq-primary-tint);
}

.pq-sec {
  margin-top: 48px;
  scroll-margin-top: 16px;
}

h2 {
  font-size: 1.4rem;
  line-height: 1.4;
  margin: 0 0 0.8rem;
}

h3 {
  font-size: 1.1rem;
  margin: 1.6rem 0 0.4rem;
}

strong {
  color: var(--pq-primary);
}

.pq-formula {
  overflow-x: auto;
}

.pq-table-wrap {
  overflow-x: auto;
}

.pq-table {
  width: 100%;
  min-width: 560px;
  border-collapse: collapse;
  font-size: 0.92rem;
  background: var(--pq-surface);
}

.pq-table th,
.pq-table td {
  border-bottom: 1px solid var(--pq-rule);
  padding: 0.55rem 0.7rem;
  text-align: left;
  vertical-align: top;
}

.pq-table thead th {
  color: var(--pq-muted);
  border-bottom: 2px solid var(--pq-ink);
}

.pq-callout {
  padding: 0.7rem 1rem;
  border-left: 5px solid var(--pq-primary);
  background: var(--pq-primary-tint);
  font-weight: 700;
}

.pq-src {
  font-size: 0.85rem;
  color: var(--pq-muted);
  overflow-wrap: anywhere;
}

.pq-note {
  font-size: 0.85rem;
  color: var(--pq-muted);
}

.pq-demo {
  margin: 1.2rem 0;
}

.pq-steps li {
  margin: 0.5rem 0;
}

.pq-steps b {
  color: var(--pq-ink);
}
</style>
