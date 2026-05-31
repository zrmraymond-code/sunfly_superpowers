<template>
  <div class="users-page">
    <h2>用户管理</h2>
    <table>
      <thead><tr><th>ID</th><th>昵称</th><th>手机</th><th>角色</th><th>注册时间</th><th>操作</th></tr></thead>
      <tbody>
        <tr v-for="u in users" :key="u.id">
          <td>{{ u.id }}</td><td>{{ u.nickname }}</td><td>{{ u.phone }}</td>
          <td><span class="role-tag">{{ u.role }}</span></td>
          <td>{{ u.created_at }}</td>
          <td>
            <select @change="changeRole(u.id, $event.target.value)" :value="u.role">
              <option value="user">user</option><option value="creator">creator</option><option value="admin">admin</option>
            </select>
            <button @click="handleBan(u.id)">封禁</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getUserList, updateUserRole, banUser } from '../api/admin.js';
const users = ref([]);
onMounted(async () => { const r = await getUserList(); users.value = r.data.users; });
async function changeRole(id, role) { await updateUserRole(id, role); alert('已更新'); }
async function handleBan(id) { if (confirm('确认封禁？')) { await banUser(id); alert('已封禁'); } }
</script>
