import styled from '@emotion/styled';
import { useState } from 'react';
import { Calendar } from './components/Calendar';

const Page = styled.div`
  padding: 20px 16px 40px;
  min-height: 100vh;
  box-sizing: border-box;
  background: #ececec;
`;

const Top = styled.div`
  max-width: 1200px;
  margin: 0 auto 16px;
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
`;

const Search = styled.input`
  font: inherit;
  font-size: 15px;
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid #ccc;
  flex: 1;
  min-width: 280px;
  max-width: 520px;
  background: #fff;
`;

export default function App() {
  const [search, setSearch] = useState('');

  return (
    <Page>
      <Top>
        <Search
          type="search"
          placeholder="Поиск задач по тексту…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Поиск задач"
        />
      </Top>
      <Calendar search={search} />
    </Page>
  );
}
