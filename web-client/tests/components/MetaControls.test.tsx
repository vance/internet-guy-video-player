/**
 * MetaControls Component Tests
 * 
 * Validates control panel behavior per spec.
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import playerReducer from '../../src/store/playerSlice';
import MetaControls from '../../src/components/MetaControls';

// Create a test store
function createTestStore(preloadedState = {}) {
  return configureStore({
    reducer: {
      player: playerReducer,
    },
    preloadedState: {
      player: {
        synchronized: true,
        sessionMode: 'stateful',
        muxer: 'jmuxer',
        transport: 'websocket',
        visibleStreams: 4,
        streams: {},
        ...preloadedState,
      },
    },
  });
}

describe('MetaControls Component', () => {
  const defaultProps = {
    onModeChange: jest.fn(),
    onMuxerChange: jest.fn(),
    onTransportChange: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render sync toggle', () => {
      render(
        <Provider store={createTestStore()}>
          <MetaControls {...defaultProps} />
        </Provider>
      );

      expect(screen.getByText(/sync/i)).toBeInTheDocument();
    });

    it('should render session mode dropdown', () => {
      render(
        <Provider store={createTestStore()}>
          <MetaControls {...defaultProps} />
        </Provider>
      );

      expect(screen.getByText(/session mode/i)).toBeInTheDocument();
    });

    it('should render muxer dropdown', () => {
      render(
        <Provider store={createTestStore()}>
          <MetaControls {...defaultProps} />
        </Provider>
      );

      expect(screen.getByText(/muxer/i)).toBeInTheDocument();
    });

    it('should render transport dropdown', () => {
      render(
        <Provider store={createTestStore()}>
          <MetaControls {...defaultProps} />
        </Provider>
      );

      expect(screen.getByText(/transport/i)).toBeInTheDocument();
    });

    it('should render show 4/8 toggle', () => {
      render(
        <Provider store={createTestStore()}>
          <MetaControls {...defaultProps} />
        </Provider>
      );

      expect(screen.getByText(/show/i)).toBeInTheDocument();
    });
  });

  describe('Sync Toggle', () => {
    it('should show checked when synchronized is true', () => {
      render(
        <Provider store={createTestStore({ synchronized: true })}>
          <MetaControls {...defaultProps} />
        </Provider>
      );

      const syncToggle = screen.getByRole('checkbox', { name: /sync/i });
      expect(syncToggle).toBeChecked();
    });

    it('should toggle synchronized state', () => {
      const store = createTestStore({ synchronized: true });
      render(
        <Provider store={store}>
          <MetaControls {...defaultProps} />
        </Provider>
      );

      const syncToggle = screen.getByRole('checkbox', { name: /sync/i });
      fireEvent.click(syncToggle);

      expect(store.getState().player.synchronized).toBe(false);
    });
  });

  describe('Session Mode Selection', () => {
    it('should display current session mode', () => {
      render(
        <Provider store={createTestStore({ sessionMode: 'stateful' })}>
          <MetaControls {...defaultProps} />
        </Provider>
      );

      const select = screen.getByDisplayValue('stateful');
      expect(select).toBeInTheDocument();
    });

    it('should call onModeChange when mode changes', () => {
      render(
        <Provider store={createTestStore()}>
          <MetaControls {...defaultProps} />
        </Provider>
      );

      const select = screen.getByDisplayValue('stateful');
      fireEvent.change(select, { target: { value: 'reconnect' } });

      expect(defaultProps.onModeChange).toHaveBeenCalledWith('reconnect');
    });
  });

  describe('Muxer Selection', () => {
    it('should display current muxer', () => {
      render(
        <Provider store={createTestStore({ muxer: 'jmuxer' })}>
          <MetaControls {...defaultProps} />
        </Provider>
      );

      const select = screen.getByDisplayValue('jmuxer');
      expect(select).toBeInTheDocument();
    });

    it('should have jmuxer, wfs, and h264-live-player options', () => {
      render(
        <Provider store={createTestStore()}>
          <MetaControls {...defaultProps} />
        </Provider>
      );

      expect(screen.getByText('jmuxer')).toBeInTheDocument();
      expect(screen.getByText('wfs')).toBeInTheDocument();
      expect(screen.getByText('h264-live-player')).toBeInTheDocument();
    });

    it('should call onMuxerChange when muxer changes', () => {
      render(
        <Provider store={createTestStore()}>
          <MetaControls {...defaultProps} />
        </Provider>
      );

      const select = screen.getByDisplayValue('jmuxer');
      fireEvent.change(select, { target: { value: 'wfs' } });

      expect(defaultProps.onMuxerChange).toHaveBeenCalledWith('wfs');
    });
  });

  describe('Transport Selection', () => {
    it('should display current transport', () => {
      render(
        <Provider store={createTestStore({ transport: 'websocket' })}>
          <MetaControls {...defaultProps} />
        </Provider>
      );

      const select = screen.getByDisplayValue('websocket');
      expect(select).toBeInTheDocument();
    });

    it('should have websocket and http options', () => {
      render(
        <Provider store={createTestStore()}>
          <MetaControls {...defaultProps} />
        </Provider>
      );

      expect(screen.getByText('websocket')).toBeInTheDocument();
      expect(screen.getByText('http')).toBeInTheDocument();
    });

    it('should call onTransportChange when transport changes', () => {
      render(
        <Provider store={createTestStore()}>
          <MetaControls {...defaultProps} />
        </Provider>
      );

      const select = screen.getByDisplayValue('websocket');
      fireEvent.change(select, { target: { value: 'http' } });

      expect(defaultProps.onTransportChange).toHaveBeenCalledWith('http');
    });
  });

  describe('Visible Streams Toggle', () => {
    it('should show 4 streams option', () => {
      render(
        <Provider store={createTestStore({ visibleStreams: 4 })}>
          <MetaControls {...defaultProps} />
        </Provider>
      );

      expect(screen.getByText('4')).toBeInTheDocument();
    });

    it('should show 8 streams option', () => {
      render(
        <Provider store={createTestStore()}>
          <MetaControls {...defaultProps} />
        </Provider>
      );

      expect(screen.getByText('8')).toBeInTheDocument();
    });

    it('should toggle between 4 and 8 streams', () => {
      const store = createTestStore({ visibleStreams: 4 });
      render(
        <Provider store={store}>
          <MetaControls {...defaultProps} />
        </Provider>
      );

      const button8 = screen.getByText('8');
      fireEvent.click(button8);

      expect(store.getState().player.visibleStreams).toBe(8);
    });
  });
});
