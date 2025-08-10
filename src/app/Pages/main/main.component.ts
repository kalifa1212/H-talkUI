import {AfterViewChecked, Component, ElementRef, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {ChatResponse} from '../../services/models/chat-response';
import {MessageResponse} from '../../services/models/message-response';
import {ChatService} from '../../services/services/chat.service';
import {MessageService} from '../../services/services/message.service';
import {KeycloakService} from '../../utils/keycloak/keycloak.service';
import {ChatListComponent} from '../../Components/chat-list/chat-list.component';
import {PickerComponent} from '@ctrl/ngx-emoji-mart';
import {FormsModule} from '@angular/forms';
import {DatePipe} from '@angular/common';
import { MessageRequest } from '../../services/models/message-request';
import { EmojiData } from '@ctrl/ngx-emoji-mart/ngx-emoji';
import {Notification} from './models/notification';
import  SockJS from 'sockjs-client';
import {Client, IMessage} from '@stomp/stompjs'; //TODO test pour la solution de "net"
import * as Stomp from 'stompjs';
import { AuthenticationResponse } from '../../services/models';
import { Router } from '@angular/router';


// declare var SockJS: any;
// declare var Stomp: any;

@Component({
  selector: 'app-main',
  standalone: true,
  imports: [
    ChatListComponent,
    FormsModule,
    DatePipe,
    PickerComponent
  ],
  templateUrl: './main.component.html',
  styleUrl: './main.component.scss'
})
export class MainComponent implements OnInit, OnDestroy, AfterViewChecked {

  //test
  //Emoji installation npm install @ctrl/ngx-emoji-mart
  selectedChat: ChatResponse = {};
  chats: Array<ChatResponse> = [];
  chatMessages: Array<MessageResponse> = [];
  socketClient: any = null;
  messageContent: string = '';
  showEmojis = false;
  connectUser:AuthenticationResponse={}
  @ViewChild('scrollableDiv') scrollableDiv!: ElementRef<HTMLDivElement>;
  private notificationSubscription: any;

  ChatElement: ChatResponse[] = [
    {
      id: "1",
      lastMessage: "Salut !",
      lastMessageTime: "2024-04-01T12:00:00Z",
      name: "Alice",
      receiverId: "user_2",
      recipientOnline: true,
      senderId: "user_1",
      unreadCount: 2
    },
    {
      id: "2",
      lastMessage: "Comment ça va ?",
      lastMessageTime: "2024-04-01T12:05:00Z",
      name: "Bob",
      receiverId: "user_1",
      recipientOnline: false,
      senderId: "user_2",
      unreadCount: 0
    },
    {
      id: "3",
      lastMessage: "On se voit demain ?",
      lastMessageTime: "2024-04-01T12:10:00Z",
      name: "Charlie",
      receiverId: "user_1",
      recipientOnline: true,
      senderId: "user_3",
      unreadCount: 1
    },
    {
      id: "4",
      lastMessage: "Ok, à plus tard !",
      lastMessageTime: "2024-04-01T12:15:00Z",
      name: "David",
      receiverId: "user_1",
      recipientOnline: false,
      senderId: "user_4",
      unreadCount: 3
    },
    {
      id: "5",
      lastMessage: "Merci pour ton aide",
      lastMessageTime: "2024-04-01T12:20:00Z",
      name: "Emma",
      receiverId: "user_1",
      recipientOnline: true,
      senderId: "user_5",
      unreadCount: 0
    }
  ];
  messageresponse: MessageResponse[]=
  [
    {
      content: 'null',
      createdAt: '2025-04-01 12:26:15',
      id: 6827,
      media: ['media_4.jpg', 'media_4.mp4'],
      receiverId: '5',
      senderId: '2',
      state: 'SEEN',
      type: 'TEXT'
    },
    {
      content: 'null',
      createdAt: '2025-04-01 12:26:15',
      id: 7990,
      media: [],
      receiverId: '5',
      senderId: '3',
      state: 'SEEN',
      type: 'TEXT'
    },
    {
      content: 'Message content #21',
      createdAt: '2025-04-01 12:26:15',
      id: 4585,
      media: ['media_5.jpg', 'media_3.mp4'],
      receiverId: '10',
      senderId: '7',
      state: 'SENT',
      type: 'TEXT'
    },
    {
      content: 'null',
      createdAt: '2025-04-01 12:26:15',
      id: 4407,
      media: [],
      receiverId: '8',
      senderId: '10',
      state: 'SEEN',
      type: 'TEXT'
    },
    {
      content: 'Message content #35',
      createdAt: '2025-04-01 12:26:15',
      id: 6122,
      media: [],
      receiverId: '1',
      senderId: '7',
      state: 'SENT',
      type: 'TEXT'
    },
    {
      content: 'Message content #82',
      createdAt: '2025-04-01 12:26:15',
      id: 4875,
      media: [],
      receiverId: '2',
      senderId: '7',
      state: 'SENT',
      type: 'TEXT'
    },
    {
      content: 'Message content #81',
      createdAt: '2025-04-01 12:26:15',
      id: 1415,
      media: [],
      receiverId: '5',
      senderId: '6',
      state: 'SENT',
      type: 'TEXT'
    },
    {
      content: 'null',
      createdAt: '2025-04-01 12:26:15',
      id: 3606,
      media: [],
      receiverId: '5',
      senderId: '3',
      state: 'SEEN',
      type: 'TEXT'
    },
    {
      content: 'null',
      createdAt: '2025-04-01 12:26:15',
      id: 4568,
      media: [],
      receiverId: '3',
      senderId: '7',
      state: 'SEEN',
      type: 'TEXT'
    },
    {
      content: 'null',
      createdAt: '2025-04-01 12:26:15',
      id: 2755,
      media: [],
      receiverId: '1',
      senderId: '1',
      state: 'SEEN',
      type: 'TEXT'
    }
  ];

  constructor(
    private router: Router,
    private chatService: ChatService,
    private messageService: MessageService,
    private keycloakService: KeycloakService,
  ) {
  }

  ngAfterViewChecked(): void {
    this.scrollToBottom();
  }

  ngOnDestroy(): void {
    if (this.socketClient !== null) {
      this.socketClient.disconnect();
     // this.notificationSubscription.unsubscribe();
      this.socketClient = null;
    }
  }

  ngOnInit(): void {
    const storedUser = localStorage.getItem("connectUser");
    if (storedUser) {
      this.connectUser = JSON.parse(storedUser);
    }
   this.initWebSocket();
    this.getAllChats();
  }
  private initWebSocket() {
    // Création du client STOMP configuré pour SockJS
    this.socketClient = new Client({
      // Création de la connexion SockJS
      webSocketFactory: () => new SockJS('http://localhost:8080/ws'),

      // Headers d’authentification
      connectHeaders: {
        'Authorization': 'Bearer ' + this.connectUser.accessToken
      },

      // Callback quand la connexion est établie
      onConnect: () => {
        const subUrl = `/user/${this.connectUser.id}/chat`;

        this.notificationSubscription = this.socketClient.subscribe(
          subUrl,
          (message: IMessage) => {
            const notification: Notification = JSON.parse(message.body);
            this.handleNotification(notification);
          }
        );
      },

      // Callback d’erreur
      onStompError: (frame) => {
        console.error('Erreur STOMP :', frame.headers['message']);
        console.error('Détails :', frame.body);
      },

      // Callback si connexion perdue
      onWebSocketClose: () => {
        console.error('Connexion WebSocket fermée');
      }
    });

    // Activation de la connexion
    this.socketClient.activate();
  }
  // private initWebSocket() {
  //
  //   let ws = new SockJS('http://localhost:8080/ws');
  //
  //   this.socketClient = Stomp.over(ws);
  //   const subUrl = `/user/${this.connectUser.id}/chat`;
  //
  //   this.socketClient.connect({'Authorization': 'Bearer ' + this.connectUser.accessToken},
  //     () => {
  //       this.notificationSubscription = this.socketClient.subscribe(subUrl,
  //         (message: any) => {
  //           const notification: Notification = JSON.parse(message.body);
  //           this.handleNotification(notification);
  //
  //         },
  //         () => console.error('Error while connecting to webSocket')
  //         );
  //     }
  //   );
  //
  // }
  private handleNotification(notification: Notification) {
    if (!notification) return;
    if (this.selectedChat && this.selectedChat.id === notification.chatId) {
      switch (notification.type) {
        case 'MESSAGE':
        case 'IMAGE':
          const message: MessageResponse = {
            senderId: notification.senderId,
            receiverId: notification.receiverId,
            content: notification.content,
            type: notification.messageType,
            media: notification.media,
            createdAt: new Date().toString()
          };
          if (notification.type === 'IMAGE') {
            this.selectedChat.lastMessage = 'Attachment';
          } else {
            this.selectedChat.lastMessage = notification.content;
          }
          this.chatMessages.push(message);
          break;
        case 'SEEN':
          this.chatMessages.forEach(m => m.state = 'SEEN');
          break;
      }
    } else {
      const destChat = this.chats.find(c => c.id === notification.chatId);
      if (destChat && notification.type !== 'SEEN') {
        if (notification.type === 'MESSAGE') {
          destChat.lastMessage = notification.content;
        } else if (notification.type === 'IMAGE') {
          destChat.lastMessage = 'Attachment';
        }
        destChat.lastMessageTime = new Date().toString();
        destChat.unreadCount! += 1;
      } else if (notification.type === 'MESSAGE') {
        const newChat: ChatResponse = {
          id: notification.chatId,
          senderId: notification.senderId,
          receiverId: notification.receiverId,
          lastMessage: notification.content,
          name: notification.chatName,
          unreadCount: 1,
          lastMessageTime: new Date().toString()
        };
        this.chats.unshift(newChat);
      }
    }
  }
  private getAllChats() {
    this.chatService.getChatsByReceiver()
    .subscribe({
      next: (res) => {
        this.chats = res;
      }
    });
  }
  private getAllChatMessages(chatId: string) {
    this.messageService.getAllMessages({
      'chat-id': chatId
    }).subscribe({
      next: (messages) => {
        this.chatMessages = messages;
      }
    });
  }
  chatSelected(chatResponse: ChatResponse) {
    this.selectedChat = chatResponse;
    this.getAllChatMessages(chatResponse.id as string);
    this.setMessagesToSeen();
    this.selectedChat.unreadCount = 0;
  }
  isSelfMessage(message: MessageResponse): boolean {
   // console.log(message.senderId," connected-->",this.connectUser.id)
    return message.senderId === this.connectUser.id;
    //return true;
  }
  private extractFileFromTarget(target: EventTarget | null): File | null {
    const htmlInputTarget = target as HTMLInputElement;
    if (target === null || htmlInputTarget.files === null) {
      return null;
    }
    return htmlInputTarget.files[0];
  }
  uploadMedia(target: EventTarget | null) {
    const file = this.extractFileFromTarget(target);
    if (file !== null) {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result) {

          const mediaLines = reader.result.toString().split(',')[1];

          this.messageService.uploadMedia({
            'chat-id': this.selectedChat.id as string,
            body: {
              file: file
            }
          }).subscribe({
            next: () => {
              const message: MessageResponse = {
                senderId: this.getSenderId(),
                receiverId: this.getReceiverId(),
                content: 'Attachment',
                type: 'IMAGE',
                state: 'SENT',
                media: [mediaLines],
                createdAt: new Date().toString()
              };
              this.chatMessages.push(message);
            }
          });
        }
      }
      reader.readAsDataURL(file);
    }
  }

  onClick() {
    this.setMessagesToSeen();
  }
  sendMessage() {
    if (this.messageContent) {
      const messageRequest: MessageRequest = {
        chatId: this.selectedChat.id,
        senderId: this.getSenderId(),
        receiverId: this.getReceiverId(),
        content: this.messageContent,
        type: 'TEXT',
      };
      this.messageService.saveMessage({
        body: messageRequest
      }).subscribe({
        next: () => {
          const message: MessageResponse = {
            senderId: this.getSenderId(),
            receiverId: this.getReceiverId(),
            content: this.messageContent,
            type: 'TEXT',
            state: 'SENT',
            createdAt: new Date().toString()
          };
          this.selectedChat.lastMessage = this.messageContent;
          this.chatMessages.push(message);
          this.messageContent = '';
          this.showEmojis = false;
        }
      });
    }
  }
  keyDown(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      this.sendMessage();
    }
  }
  logout() {
    localStorage.removeItem("connectUser");
    localStorage.clear();
    this.router.navigate(['/login']);
    //this.keycloakService.logout();

  }
  private setMessagesToSeen() {
    this.messageService.setMessageToSeen({
      'chat-id': this.selectedChat.id as string
    }).subscribe({
      next: () => {
      }
    });
  }
  onSelectEmojis(emojiSelected: any) {
    const emoji: EmojiData = emojiSelected.emoji;
    this.messageContent += emoji.native;
  }
  userProfile() {
   //this.keycloakService.accountManagement();
  }
  private getSenderId(): string {
    if (this.selectedChat.senderId === this.keycloakService.userId) {
      return this.selectedChat.senderId as string;
    }
    return this.selectedChat.receiverId as string;
  }
  private scrollToBottom() {
    if (this.scrollableDiv) {
      const div = this.scrollableDiv.nativeElement;
      div.scrollTop = div.scrollHeight;
    }
  }


  private getReceiverId(): string {
    if (this.selectedChat.senderId === this.keycloakService.userId) {
      return this.selectedChat.receiverId as string;
    }
    return this.selectedChat.senderId as string;
  }

}
