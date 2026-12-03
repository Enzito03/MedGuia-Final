import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { DarkPalette, LightPalette, Palette } from '../tema/paleta';
import { Alarme, RegistroDose, Usuario } from '../tipos/modelos';
import { MedGuiaRepository } from '../banco-dados/RepositorioMedGuia';
import { AlarmService } from '../servicos/ServicoAlarme';

interface AppContextData {
  isDark: boolean;
  toggleTheme: () => void;
  pal: Palette;
  loggedInUser: Usuario | null;
  setLoggedInUser: (user: Usuario | null) => Promise<void>;
  logout: () => Promise<void>;
  sessionReady: boolean;
  firstPatient: Usuario | null;
  refreshFirstPatient: () => Promise<Usuario | null>;
  selectedPatientForDoctor: Usuario | null;
  setSelectedPatientForDoctor: (patient: Usuario | null) => void;
  doctorPatients: Usuario[];
  refreshDoctorPatients: () => Promise<void>;
  alarmesList: Alarme[];
  registrosList: RegistroDose[];
  refreshPatientData: () => Promise<void>;
  notifRead: boolean;
  markNotifRead: () => void;
  activeAlertAlarm: Alarme | null;
  setActiveAlertAlarm: (alarm: Alarme | null) => void;
  confirmDose: (alarm: Alarme) => Promise<void>;
}

const AppContext = createContext<AppContextData>({} as AppContextData);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(false);
  const pal = isDark ? DarkPalette : LightPalette;

  const [loggedInUser, setLoggedInUserState] = useState<Usuario | null>(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [firstPatient, setFirstPatient] = useState<Usuario | null>(null);
  const [selectedPatientForDoctor, setSelectedPatientForDoctor] = useState<Usuario | null>(null);
  const [doctorPatients, setDoctorPatients] = useState<Usuario[]>([]);
  const [alarmesList, setAlarmesList] = useState<Alarme[]>([]);
  const [registrosList, setRegistrosList] = useState<RegistroDose[]>([]);
  const [notifRead, setNotifRead] = useState(false);
  const [activeAlertAlarm, setActiveAlertAlarm] = useState<Alarme | null>(null);

  const toggleTheme = () => setIsDark((prev) => !prev);
  const markNotifRead = () => setNotifRead(true);

  const refreshFirstPatient = useCallback(async () => {
    const p = await MedGuiaRepository.getFirstPatient();
    setFirstPatient(p);
    return p;
  }, []);

  const refreshDoctorPatients = useCallback(async () => {
    if (loggedInUser && loggedInUser.tipo === 'medico') {
      const list = await MedGuiaRepository.getPatientsForDoctor(loggedInUser.id);
      setDoctorPatients(list);
      if (list.some((p) => p.vinculoStatus === 'pendente')) {
        setNotifRead(false);
      }
    }
  }, [loggedInUser]);

  const refreshPatientData = useCallback(async () => {
    if (loggedInUser && loggedInUser.tipo === 'paciente') {
      const [alarmes, registros] = await Promise.all([
        MedGuiaRepository.getAlarmesForUser(loggedInUser.id),
        MedGuiaRepository.getRegistrosForUser(loggedInUser.id),
      ]);
      setAlarmesList(alarmes);
      setRegistrosList(registros);
    }
  }, [loggedInUser]);

  const setLoggedInUser = useCallback(async (user: Usuario | null) => {
    if (user?.tipo === 'medico') {
      await MedGuiaRepository.saveDoctorSession(user.id);
    } else {
      await MedGuiaRepository.clearDoctorSession();
    }
    setLoggedInUserState(user);
  }, []);

  const logout = useCallback(async () => {
    await MedGuiaRepository.clearDoctorSession();
    setLoggedInUserState(null);
    setSelectedPatientForDoctor(null);
  }, []);

  useEffect(() => {
    let active = true;

    const restoreDoctorSession = async () => {
      try {
        const doctor = await MedGuiaRepository.getSavedDoctorSession();
        if (active && doctor) {
          setLoggedInUserState(doctor);
        }
      } catch (error) {
        console.error('Não foi possível restaurar a sessão do médico.', error);
      } finally {
        if (active) setSessionReady(true);
      }
    };

    void restoreDoctorSession();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    refreshFirstPatient();
  }, [refreshFirstPatient]);

  useEffect(() => {
    if (!loggedInUser) {
      setDoctorPatients([]);
      setAlarmesList([]);
      setRegistrosList([]);
      return;
    }
    if (loggedInUser.tipo === 'medico') {
      refreshDoctorPatients();
    } else {
      refreshPatientData();
    }
  }, [loggedInUser, refreshDoctorPatients, refreshPatientData]);

  const confirmDose = async (alarm: Alarme) => {
    await AlarmService.confirmDose(alarm);
    await refreshPatientData();
  };

  return (
    <AppContext.Provider
      value={{
        isDark,
        toggleTheme,
        pal,
        loggedInUser,
        setLoggedInUser,
        logout,
        sessionReady,
        firstPatient,
        refreshFirstPatient,
        selectedPatientForDoctor,
        setSelectedPatientForDoctor,
        doctorPatients,
        refreshDoctorPatients,
        alarmesList,
        registrosList,
        refreshPatientData,
        notifRead,
        markNotifRead,
        activeAlertAlarm,
        setActiveAlertAlarm,
        confirmDose,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
