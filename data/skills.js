window.WALDVELD_SKILLS_DEFAULT = [
  {
    id: 'engenharia-computacao',
    title: 'Engenharia da Computação',
    shortTitle: 'Computação',
    subtitle: 'Sistemas, automação e infraestrutura',
    color: '#2563EB',
    icon: 'cpu',
    page: 'habilidades/engenharia-computacao.html',
    lead: 'Arquitetura de sistemas, automação em Python, administração Linux e cibersegurança operacional.',
    children: [
      {
        id: 'python',
        title: 'Python',
        shortTitle: 'Python',
        subtitle: 'Automação e análise',
        color: '#2563EB',
        icon: 'code',
        page: 'habilidades/python.html',
        lead: 'Automação de rotinas técnicas, processamento de dados estruturados e utilitários de linha de comando.',
        children: []
      },
      {
        id: 'linux',
        title: 'Linux',
        shortTitle: 'Linux',
        subtitle: 'Servidores e segurança',
        color: '#2563EB',
        icon: 'server',
        page: 'habilidades/linux.html',
        lead: 'Administração de servidores, systemd, diagnósticos de desempenho, rede local e automação em shell.',
        children: [
          {
            id: 'ciberseguranca',
            title: 'Cibersegurança',
            shortTitle: 'Segurança',
            subtitle: 'Hardening e auditoria',
            color: '#D97706',
            icon: 'shield',
            page: 'habilidades/ciberseguranca.html',
            lead: 'Princípio do menor privilégio, endurecimento de hosts Linux e redução de superfície de exposição.',
            children: []
          },
          {
            id: 'observabilidade-linux',
            title: 'Observabilidade & Systemd',
            shortTitle: 'Observabilidade',
            subtitle: 'Telemetria e logs',
            color: '#2563EB',
            icon: 'activity',
            page: 'habilidades/observabilidade-linux.html',
            lead: 'Monitoramento contínuo de serviços, journald, métricas de kernel e resposta a incidentes.',
            children: []
          }
        ]
      }
    ]
  },
  {
    id: 'engenharia-dados',
    title: 'Engenharia de Dados',
    shortTitle: 'Dados',
    subtitle: 'Pipelines e modelagem analítica',
    color: '#EAB308',
    icon: 'database',
    page: 'habilidades/engenharia-dados.html',
    lead: 'Pipelines de ingestão e transformação, modelagem analítica, qualidade e governança de dados.',
    children: []
  },
  {
    id: 'saude',
    title: 'Saúde',
    shortTitle: 'Saúde',
    subtitle: 'Clínica, risco e biologia',
    color: '#0E9F6E',
    icon: 'heart',
    page: 'habilidades/saude.html',
    lead: 'Integração entre engenharia clínica, biologia molecular e análise de risco e crédito em saúde.',
    children: [
      {
        id: 'engenharia-clinica',
        title: 'Engenharia Clínica',
        shortTitle: 'Eng. Clínica',
        subtitle: 'Tecnologia hospitalar',
        color: '#0E9F6E',
        icon: 'activity',
        page: 'habilidades/engenharia-clinica.html',
        lead: 'Gestão do ciclo de vida de tecnologia médico-hospitalar, calibração e conformidade normativa.',
        children: [
          {
            id: 'gestao-parque-tecnologico',
            title: 'Gestão de Parque Tecnológico',
            shortTitle: 'Parque Tec.',
            subtitle: 'Ciclo de vida e aquisição',
            color: '#0E9F6E',
            icon: 'layers',
            page: 'habilidades/gestao-parque-tecnologico.html',
            lead: 'Inventário técnico, comissionamento, obsolescência e planejamento de incorporação hospitalar.',
            children: [
              {
                id: 'tecnovigilancia-anvisa',
                title: 'Tecnovigilância & ANVISA',
                shortTitle: 'Tecnovigilância',
                subtitle: 'Conformidade RDC',
                color: '#0E9F6E',
                icon: 'shield',
                page: 'habilidades/tecnovigilancia-anvisa.html',
                lead: 'Rastreabilidade regulatória, gestão de alertas sanitários e conformidade com RDCs.',
                children: []
              }
            ]
          },
          {
            id: 'metrologia-calibracao',
            title: 'Metrologia & Calibração',
            shortTitle: 'Metrologia',
            subtitle: 'Segurança elétrica e ensaios',
            color: '#0E9F6E',
            icon: 'gear',
            page: 'habilidades/metrologia-calibracao.html',
            lead: 'Protocolos de calibração rastreável, ensaios de segurança elétrica e planos preventivos.',
            children: []
          }
        ]
      },
      {
        id: 'risco-credito-saude',
        title: 'Análise de Risco e Crédito em Saúde',
        shortTitle: 'Risco & Crédito',
        subtitle: 'Modelagem econômica',
        color: '#0E9F6E',
        icon: 'chart',
        page: 'habilidades/risco-credito-saude.html',
        lead: 'Avaliação quantitativa de risco assistencial e de crédito para prestadores, clínicas e operadoras.',
        children: []
      },
      {
        id: 'biologia-molecular',
        title: 'Biologia Molecular',
        shortTitle: 'Bio. Molecular',
        subtitle: 'Diagnóstico e bancada',
        color: '#0E9F6E',
        icon: 'dna',
        page: 'habilidades/biologia-molecular.html',
        lead: 'Leitura crítica de metodologias moleculares, fluxos laboratoriais e sistemas de informação.',
        children: []
      }
    ]
  },
  {
    id: 'telecomunicacoes-redes',
    title: 'Telecomunicações e Redes',
    shortTitle: 'Telecom',
    subtitle: 'Infraestrutura IP e Open RAN',
    color: '#0891B2',
    icon: 'radio',
    page: 'habilidades/telecomunicacoes-redes.html',
    lead: 'Arquitetura de redes IP, conectividade de alta disponibilidade e redes de acesso abertas em Open RAN.',
    children: [
      {
        id: 'open-ran',
        title: 'Open RAN',
        shortTitle: 'Open RAN',
        subtitle: 'RU, DU, CU e RIC',
        color: '#0891B2',
        icon: 'network',
        page: 'habilidades/open-ran.html',
        lead: 'Arquiteturas abertas de acesso por rádio (RU, DU e CU), interoperabilidade e controladores RIC.',
        children: []
      }
    ]
  }
];