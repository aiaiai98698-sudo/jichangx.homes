<script setup lang="ts">
import { computed, ref } from 'vue';
import clientsData from '../../../../data/clients.json';

const platformFilter = ref<string>('all');
const coreFilter = ref<string>('all');
const search = ref<string>('');

const platforms = ['Windows', 'macOS', 'Android', 'iOS', 'Linux', 'OpenWrt'];
const cores = ['Mihomo', 'sing-box', 'Xray'];

const filteredClients = computed(() => {
  const q = search.value.trim().toLowerCase();
  return clientsData.filter((c) => {
    if (platformFilter.value !== 'all') {
      const pText = c.platforms.join(' ');
      if (!pText.includes(platformFilter.value)) return false;
    }
    if (coreFilter.value !== 'all') {
      if (!c.cores || !c.cores.includes(coreFilter.value)) return false;
    }
    if (q) {
      const hay = `${c.name} ${c.clientId} ${c.facts || ''} ${c.focus || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
});

function reset() {
  platformFilter.value = 'all';
  coreFilter.value = 'all';
  search.value = '';
}
</script>

<template>
  <section class="xj-compat" aria-label="28 款代理客户端兼容性查询">
    <div class="xj-card xj-compat-bar">
      <div class="xj-compat-field">
        <label for="compat-q">检索客户端或内核</label>
        <input id="compat-q" v-model="search" type="search" placeholder="例如：Clash Verge Rev、Shadowrocket、sing-box..." />
      </div>
      <div class="xj-compat-field">
        <label for="compat-os">操作系统平台</label>
        <select id="compat-os" v-model="platformFilter">
          <option value="all">全部 6 大平台</option>
          <option v-for="p in platforms" :key="p" :value="p">{{ p }}</option>
        </select>
      </div>
      <div class="xj-compat-field">
        <label for="compat-core">核心/生态</label>
        <select id="compat-core" v-model="coreFilter">
          <option value="all">不限内核</option>
          <option v-for="c in cores" :key="c" :value="c">{{ c }}</option>
        </select>
      </div>
    </div>

    <div class="xj-compat-status">
      <span>共检索到 <strong class="tabular-nums">{{ filteredClients.length }}</strong> / 28 款代理客户端档案</span>
      <button v-if="platformFilter !== 'all' || coreFilter !== 'all' || search" type="button" class="xj-reset-btn" @click="reset">清空条件</button>
    </div>

    <div class="xj-compat-table-wrap">
      <table class="xj-compat-table">
        <thead>
          <tr>
            <th>客户端名称</th>
            <th>支持平台</th>
            <th>内核线索</th>
            <th>配置格式线索</th>
            <th>授权条件</th>
            <th>官方入口</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in filteredClients" :key="c.clientId" :id="`card-client-${c.clientId}`">
            <td><strong>{{ c.name }}</strong></td>
            <td>{{ c.platforms.join(' / ') }}</td>
            <td>{{ c.cores ? c.cores.join(' / ') : '未知 / 依实际核心' }}</td>
            <td>{{ c.configFormats ? c.configFormats.join(' / ') : '未知 / 需查阅官方' }}</td>
            <td>{{ c.licenseType }}</td>
            <td>
              <a v-if="c.officialUrl" :href="c.officialUrl" target="_blank" rel="noopener noreferrer">官方页</a>
              <span v-else>待核实</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.xj-compat-bar {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
  padding: 16px;
  margin-bottom: 12px;
}

.xj-compat-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.xj-compat-field label {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--xj-muted);
}

.xj-compat-field input,
.xj-compat-field select {
  padding: 8px 10px;
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-sm);
  background: var(--xj-bg);
}

.xj-compat-status {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  font-size: 0.86rem;
  color: var(--xj-muted);
}

.xj-reset-btn {
  background: none;
  border: none;
  color: var(--xj-copper-dark);
  text-decoration: underline;
  cursor: pointer;
}

.xj-compat-table-wrap {
  overflow-x: auto;
}
</style>
