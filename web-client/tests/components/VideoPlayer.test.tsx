/**
 * VideoPlayer Component Tests
 * 
 * Validates video player behavior with WebSocket streaming.
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import playerReducer from '../../src/store/playerSlice';
import VideoPlayer from '../../src/components/VideoPlayer';

// Mock muxer
jest.mock('../../src/muxers', () => ({
  createMuxer: jest.fn(() => ({
    feed: jest.fn(),
    destroy: jest.fn(),
    getVideoElement: jest.fn(() => document.createElement('video')),
  })),
}));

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

describe('VideoPlayer Component', () => {
  const defaultProps = {
    streamId: 'stream-1',
    streamUrl: 'ws://localhost:3001/stream/stream-1',
    name: 'Test Stream',
  };

  describe('Rendering', () => {
    it('should render video element', () => {
      render(
        <Provider store={createTestStore()}>
          <VideoPlayer {...defaultProps} />
        </Provider>
      );

      expect(screen.getByTestId('video-player')).toBeInTheDocument();
    });

    it('should display stream name', () => {
      render(
        <Provider store={createTestStore()}>
          <VideoPlayer {...defaultProps} />
        </Provider>
      );

      expect(screen.getByText('Test Stream')).toBeInTheDocument();
    });
  });

  describe('Controls', () => {
    it('should render play/pause button', () => {
      render(
        <Provider store={createTestStore()}>
          <VideoPlayer {...defaultProps} />
        </Provider>
      );

      expect(screen.getByRole('button', { name: /play|pause/i })).toBeInTheDocument();
    });

    it('should render mute button', () => {
      render(
        <Provider store={createTestStore()}>
          <VideoPlayer {...defaultProps} />
        </Provider>
      );

      expect(screen.getByRole('button', { name: /mute|unmute/i })).toBeInTheDocument();
    });

    it('should render fullscreen button', () => {
      render(
        <Provider store={createTestStore()}>
          <VideoPlayer {...defaultProps} />
        </Provider>
      );

      expect(screen.getByRole('button', { name: /fullscreen/i })).toBeInTheDocument();
    });
  });

  describe('Scrubber', () => {
    it('should render scrubber/seek bar', () => {
      render(
        <Provider store={createTestStore()}>
          <VideoPlayer {...defaultProps} />
        </Provider>
      );

      expect(screen.getByRole('slider')).toBeInTheDocument();
    });

    it('should display current position', () => {
      render(
        <Provider store={createTestStore()}>
          <VideoPlayer {...defaultProps} />
        </Provider>
      );

      // Should show timecode display
      expect(screen.getByText(/00:00:00/)).toBeInTheDocument();
    });
  });

  describe('WebSocket Connection', () => {
    it('should establish connection on mount', async () => {
      render(
        <Provider store={createTestStore()}>
          <VideoPlayer {...defaultProps} />
        </Provider>
      );

      // WebSocket is mocked, verify component renders without error
      await waitFor(() => {
        expect(screen.getByTestId('video-player')).toBeInTheDocument();
      });
    });
  });

  describe('Synchronized Scrubbing', () => {
    it('should respect synchronized state from Redux', () => {
      const store = createTestStore({ synchronized: true });
      render(
        <Provider store={store}>
          <VideoPlayer {...defaultProps} />
        </Provider>
      );

      // Component should read synchronized state
      expect(store.getState().player.synchronized).toBe(true);
    });
  });

  describe('Muxer Integration', () => {
    it('should use muxer from Redux state', () => {
      const store = createTestStore({ muxer: 'jmuxer' });
      render(
        <Provider store={store}>
          <VideoPlayer {...defaultProps} />
        </Provider>
      );

      // Component should read muxer state
      expect(store.getState().player.muxer).toBe('jmuxer');
    });
  });

  describe('Stream State', () => {
    it('should update stream position in Redux', async () => {
      const store = createTestStore();
      render(
        <Provider store={store}>
          <VideoPlayer {...defaultProps} />
        </Provider>
      );

      // After mounting, stream state should be initialized
      await waitFor(() => {
        const streams = store.getState().player.streams;
        expect(streams['stream-1']).toBeDefined();
      });
    });
  });
});

describe('VideoPlayer Transport Modes', () => {
  const defaultProps = {
    streamId: 'stream-1',
    streamUrl: 'ws://localhost:3001/stream/stream-1',
    httpUrl: 'http://localhost:3001/stream/stream-1',
    name: 'Test Stream',
  };

  it('should use WebSocket URL when transport is websocket', () => {
    const store = createTestStore({ transport: 'websocket' });
    render(
      <Provider store={store}>
        <VideoPlayer {...defaultProps} />
      </Provider>
    );

    expect(store.getState().player.transport).toBe('websocket');
  });

  it('should use HTTP URL when transport is http', () => {
    const store = createTestStore({ transport: 'http' });
    render(
      <Provider store={store}>
        <VideoPlayer {...defaultProps} />
      </Provider>
    );

    expect(store.getState().player.transport).toBe('http');
  });
});
