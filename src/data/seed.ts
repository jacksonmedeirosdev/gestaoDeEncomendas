import type { Resident, User } from '../types'

export const seedUsers: User[] = [
  {
    id: 'user-portaria',
    nome: 'Porteiro do Teste',
    email: 'portaria@teste.com',
    perfil: 'portaria',
  },
  {
    id: 'user-morador',
    nome: 'VANESSA CESARIO DE MEDEIROS',
    email: 'morador@teste.com',
    perfil: 'morador',
    residentId: 'resident-1',
  },
]

export const seedResidents: Resident[] = [
  {
    id: 'resident-1',
    nomeCompleto: 'Ana Souza',
    variacoesNome: ['Ana S.', 'A. Souza'],
    bloco: 'A',
    apartamento: '101',
    telefone: '(11) 90000-0001',
  },
  {
    id: 'resident-2',
    nomeCompleto: 'Bruno Oliveira',
    variacoesNome: ['Bruno O.', 'B. Oliveira'],
    bloco: 'A',
    apartamento: '102',
    telefone: '(11) 90000-0002',
  },
  {
    id: 'resident-3',
    nomeCompleto: 'Carla Diniz',
    variacoesNome: ['Carla D.'],
    bloco: 'A',
    apartamento: '103',
    telefone: '(11) 90000-0003',
  },
  {
    id: 'resident-4',
    nomeCompleto: 'VANESSA CESARIO DE MEDEIROS',
    variacoesNome: ['VANESSA MEDEIROS', 'V. CESARIO', 'V. DE MEDEIROS'],
    bloco: 'B',
    apartamento: '604',
    telefone: '(11) 90000-0004',
  },
  {
    id: 'resident-5',
    nomeCompleto: 'Érica Almeida',
    variacoesNome: ['Erica Almeida', 'É. Almeida'],
    bloco: 'B',
    apartamento: '202',
    telefone: '(11) 90000-0005',
  },
  {
    id: 'resident-6',
    nomeCompleto: 'Marcos Lima',
    variacoesNome: ['Marcos L.', 'M. Lima'],
    bloco: 'B',
    apartamento: '203',
    telefone: '(11) 90000-0006',
  },
  {
    id: 'resident-7',
    nomeCompleto: 'Marcos Lima',
    variacoesNome: ['Marcos Lima Junior', 'Marcos L. Jr.'],
    bloco: 'C',
    apartamento: '301',
    telefone: '(11) 90000-0007',
  },
  {
    id: 'resident-8',
    nomeCompleto: 'Paula Nogueira',
    variacoesNome: ['P. Nogueira'],
    bloco: 'C',
    apartamento: '302',
    telefone: '(11) 90000-0008',
  },
  {
    id: 'resident-9',
    nomeCompleto: 'Jackson Douglas Galdino de Medeiros',
    variacoesNome: ['Jackson Medeiros', 'J. Galdino'],
    bloco: 'C',
    apartamento: '303',
    telefone: '(11) 90000-0009',
  },
  {
    id: 'resident-10',
    nomeCompleto: 'Maria do Livramento Galdino dos Santos',
    variacoesNome: ['Maria do Livramento', 'M. do Livramento', 'Menta'],
    bloco: 'D',
    apartamento: '401',
    telefone: '(11) 90000-0010',
  },
  {
    id: 'resident-11',
    nomeCompleto: 'VANESSA CESARIO DE MEDEIROS',
    variacoesNome: ['VANESSA MEDEIROS', 'V. CESARIO', 'V. DE MEDEIROS'],
    bloco: 'A',
    apartamento: '601',
    telefone: '(11) 90000-0120',
  }
]
