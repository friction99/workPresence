\restrict dbmate

-- Dumped from database version 16.14 (Debian 16.14-1.pgdg13+1)
-- Dumped by pg_dump version 17.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: event_cluster_mapping; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.event_cluster_mapping (
    slack_ts text NOT NULL,
    cluster_id uuid NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: presence_events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.presence_events (
    slack_ts text NOT NULL,
    user_id text NOT NULL,
    channel_id text NOT NULL,
    text text NOT NULL,
    type text NOT NULL,
    created_at timestamp without time zone NOT NULL
);


--
-- Name: schema_migrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.schema_migrations (
    version character varying NOT NULL
);


--
-- Name: semantic_clusters; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.semantic_clusters (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    cluster_name text NOT NULL,
    summary text NOT NULL,
    representative_message jsonb NOT NULL,
    cluster_size integer NOT NULL,
    generated_at timestamp without time zone DEFAULT now() NOT NULL,
    last_seen_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: event_cluster_mapping event_cluster_mapping_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_cluster_mapping
    ADD CONSTRAINT event_cluster_mapping_pkey PRIMARY KEY (slack_ts, cluster_id);


--
-- Name: presence_events presence_events_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.presence_events
    ADD CONSTRAINT presence_events_pkey PRIMARY KEY (slack_ts);


--
-- Name: schema_migrations schema_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.schema_migrations
    ADD CONSTRAINT schema_migrations_pkey PRIMARY KEY (version);


--
-- Name: semantic_clusters semantic_clusters_cluster_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.semantic_clusters
    ADD CONSTRAINT semantic_clusters_cluster_name_key UNIQUE (cluster_name);


--
-- Name: semantic_clusters semantic_clusters_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.semantic_clusters
    ADD CONSTRAINT semantic_clusters_pkey PRIMARY KEY (id);


--
-- Name: idx_presence_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_presence_created_at ON public.presence_events USING btree (created_at);


--
-- Name: idx_presence_type; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_presence_type ON public.presence_events USING btree (type);


--
-- Name: idx_presence_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_presence_user ON public.presence_events USING btree (user_id);


--
-- PostgreSQL database dump complete
--

\unrestrict dbmate


--
-- Dbmate schema migrations
--

INSERT INTO public.schema_migrations (version) VALUES
    ('20260523075426');
