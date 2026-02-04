import { useFocusEffect, useRouter } from "expo-router";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { SUPABASE_ANON_KEY, SUPABASE_URL } from "../../env";
import { bootstrapSession } from "../../lib/authSession";
import { supabase } from "../../lib/supabase";
import ActivityLogItem, { ActivityLog } from "./ActivityLogItem";

type ActivityLogListProps = {
  header?: React.ReactNode;
};

const PAGE_SIZE = 30;

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatDateLabel(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "--";
  const now = new Date();
  const time = date.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  if (isSameDay(date, now)) return `Hoje • ${time}`;
  const day = date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
  });
  return `${day} • ${time}`;
}

function getActionLabel(item: ActivityLog) {
  if (item.type === "bank_hours") {
    if (item.status === "success" || item.status === "approved") {
      return "Receber";
    }
    if (item.status === "warning") return "Justificar";
  }
  if (item.type === "justification" && item.status === "pending") return "Info";
  return "Info";
}

export default function ActivityLogList({ header }: ActivityLogListProps) {
  const router = useRouter();
  const [items, setItems] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const refreshingRef = useRef(false);
  const didFocusRef = useRef(false);

  useEffect(() => {
    void bootstrapSession();
  }, []);

  const fetchPage = useCallback(async (pageIndex: number) => {
    let { data: sessionData, error: sessionErr } =
      await supabase.auth.getSession();
    let accessToken = sessionData?.session?.access_token ?? null;
    if (sessionErr || !accessToken) {
      const refresh = await supabase.auth.refreshSession();
      accessToken = refresh.data?.session?.access_token ?? null;
    }
    if (!accessToken) {
      throw new Error("Usuario nao autenticado.");
    }

    const offset = pageIndex * PAGE_SIZE;
    const end = offset + PAGE_SIZE - 1;

    const url = new URL(`${SUPABASE_URL}/rest/v1/v_employee_activity_log_safe`);
    url.searchParams.set(
      "select",
      "id,type,status,title,description,created_at,metadata",
    );
    url.searchParams.set("order", "created_at.desc");

    const response = await fetch(url.toString(), {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${accessToken}`,
        Range: `${offset}-${end}`,
        "Range-Unit": "items",
      },
    });

    const data = (await response.json()) as ActivityLog[];

    if (!response.ok) {
      const message =
        (data as unknown as { message?: string }).message ??
        "Falha ao carregar historico.";
      throw new Error(message);
    }

    return data ?? [];
  }, []);

  const loadInitial = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchPage(0);
      setItems(data);
      setPage(0);
      setHasMore(data.length === PAGE_SIZE);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Falha ao carregar historico.";
      Alert.alert("Erro", message);
    } finally {
      setLoading(false);
    }
  }, [fetchPage]);

  const refresh = useCallback(async () => {
    if (refreshingRef.current) return;
    refreshingRef.current = true;
    setRefreshing(true);
    try {
      const data = await fetchPage(0);
      setItems(data);
      setPage(0);
      setHasMore(data.length === PAGE_SIZE);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Falha ao carregar historico.";
      Alert.alert("Erro", message);
    } finally {
      refreshingRef.current = false;
      setRefreshing(false);
    }
  }, [fetchPage]);

  const loadMore = useCallback(async () => {
    if (loadingMore || loading || refreshing || !hasMore) return;
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const data = await fetchPage(nextPage);
      setItems((prev) => [...prev, ...data]);
      setPage(nextPage);
      setHasMore(data.length === PAGE_SIZE);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Falha ao carregar historico.";
      Alert.alert("Erro", message);
    } finally {
      setLoadingMore(false);
    }
  }, [fetchPage, hasMore, loading, loadingMore, page, refreshing]);

  useFocusEffect(
    useCallback(() => {
      if (!didFocusRef.current) {
        didFocusRef.current = true;
        return;
      }
      void refresh();
    }, [refresh]),
  );

  React.useEffect(() => {
    void loadInitial();
  }, [loadInitial]);

  const handleActionPress = useCallback(
    (item: ActivityLog) => {
      const label = getActionLabel(item);
      if (label === "Receber") {
        router.push("/bank-hours");
        return;
      }
      if (label === "Justificar") {
        router.push("/justification");
        return;
      }
      router.push(`/logs/${item.id}`);
    },
    [router],
  );

  const renderItem = useCallback(
    ({ item }: { item: ActivityLog }) => (
      <ActivityLogItem
        item={item}
        dateLabel={formatDateLabel(item.created_at)}
        actionLabel={getActionLabel(item)}
        onPressAction={handleActionPress}
      />
    ),
    [handleActionPress],
  );

  const keyExtractor = useCallback((item: ActivityLog) => item.id, []);

  const ListHeaderComponent = useMemo(
    () => (
      <View style={styles.headerBlock}>
        {!!header && <View style={styles.headerStack}>{header}</View>}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Notificações</Text>
        </View>
      </View>
    ),
    [header],
  );

  const ListEmptyComponent = useMemo(() => {
    if (loading) {
      return (
        <View style={styles.stateWrap}>
          <ActivityIndicator color="#ffffff" />
          <Text style={styles.stateText}>Carregando...</Text>
        </View>
      );
    }
    return (
      <View style={styles.stateWrap}>
        <Text style={styles.stateText}>Sem atualizacoes por aqui.</Text>
      </View>
    );
  }, [loading]);

  const ListFooterComponent = useMemo(() => {
    if (!loadingMore) return null;
    return (
      <View style={styles.footerWrap}>
        <ActivityIndicator color="#ffffff" />
      </View>
    );
  }, [loadingMore]);

  return (
    <FlatList
      data={items}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      onEndReached={loadMore}
      onEndReachedThreshold={0.3}
      ListHeaderComponent={ListHeaderComponent}
      ListEmptyComponent={ListEmptyComponent}
      ListFooterComponent={ListFooterComponent}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={refresh}
          tintColor="#ffffff"
        />
      }
      contentContainerStyle={styles.content}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 18,
    paddingTop: 40,
    paddingBottom: 24,
    gap: 12,
  },
  headerBlock: {
    gap: 12,
  },
  headerStack: {
    gap: 14,
  },
  sectionHeader: {
    marginTop: 6,
  },
  sectionTitle: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
  stateWrap: {
    paddingVertical: 18,
    alignItems: "center",
    gap: 8,
  },
  stateText: {
    color: "#cfcfcf",
    fontSize: 13,
    fontWeight: "600",
  },
  footerWrap: {
    paddingVertical: 12,
    alignItems: "center",
  },
});
